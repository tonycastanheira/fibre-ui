// Regressions found by using the data blocks in a browser: right-to-left layout,
// counts and empty values in the JSON viewer, the activity feed's times, code
// that stays left to right, and the comparison table's section titles.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { ActivityFeed } from "../ui/activity-feed.ts"
import { CodeBlock } from "../ui/code-block.ts"
import { ComparisonTable } from "../ui/comparison-table.ts"
import { DescriptionList } from "../ui/description-list.ts"
import { DiffViewer } from "../ui/diff-viewer.ts"
import { JsonViewer } from "../ui/json-viewer.ts"
import { Leaderboard } from "../ui/leaderboard.ts"
import { LogViewer } from "../ui/log-viewer.ts"

const Page = Html.component({ name: "Page", model: Schema.Struct({}), message: UiSchema.TaggedEnum({}) }).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.main.children(
      JsonViewer(h, { label: "Response", value: { only: { one: 1 }, list: ["a"], none: [], blank: {} }, open: 2 }),
      ActivityFeed(h, { label: "Activity", items: [{ id: "1", actor: "Ada Lee", action: "closed an issue", time: "2 hours ago", datetime: "2026-12-11T08:00:00Z" }] }),
      CodeBlock(h, { key: "qa-code", code: "bun add fibre-ui", title: "Terminal", language: "sh" }),
      CodeBlock(h, { key: "qa-code-plain", code: "GET /", label: "Request" }),
      ComparisonTable(h, { caption: "Plans", plans: ["Free", "Team"], sections: [{ title: "Support", rows: [{ feature: "Email", values: [true, false] }] }] }),
      Leaderboard(h, { label: "Top", entries: [{ id: "a", name: "Ada", value: 10 }, { id: "b", name: "Bo", value: -5 }] }),
      LogViewer(h, { label: "Unwrapped log", wrap: false, lines: [{ time: "10:01", level: "info", message: "Start" }] }),
      LogViewer(h, { label: "Wrapped log", lines: [{ time: "10:01", level: "info", message: "Start" }] }),
      DiffViewer(h, { title: "a.txt", before: "a", after: "b" }),
      DescriptionList(h, { items: [{ term: "Order", details: "#1" }] })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("data blocks, after browser QA", () => {
  test("the JSON viewer counts one key and one item in the singular", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.text("{1 key}")).toHaveCount(1)
        yield* p.expect(Locator.text("[1 item]")).toHaveCount(1)
        yield* p.expect(Locator.text("{1 keys}")).toHaveCount(0)
      })
    ))

  test("an empty object or array is shown as {} or [], with nothing to open", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.text("[]")).toHaveCount(1)
        yield* p.expect(Locator.text("{}")).toHaveCount(1)
        // The root, `only` and `list`: the two empty values are not expandable.
        yield* p.expect(Locator.tag("summary")).toHaveCount(3)
        yield* p.expect(Locator.text("[0 items]")).toHaveCount(0)
      })
    ))

  test("the JSON viewer reads left to right, like code, on any page", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("group", { name: "Response" })).toHaveAttribute("dir", "ltr")
      })
    ))

  test("the activity feed's <time> holds only the time; the dot is hidden", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.tag("time"), Locator.text("2 hours ago"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("aria-hidden", "true"), Locator.text("· "))).toHaveCount(1)
      })
    ))

  test("the feed's joining line and the leaderboard's bars sit at the inline start", () =>
    play((p) =>
      Effect.gen(function*() {
        // The comparison table's sticky feature cells (2) and the leaderboard's bars (2).
        yield* p.expect(Locator.className("start-0")).toHaveCount(4)
        yield* p.expect(Locator.className("left-0")).toHaveCount(0)
      })
    ))

  test("code reads left to right on any page", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.tag("pre"), Locator.attr("dir", "ltr"))).toHaveCount(2)
        yield* p.expect(Locator.and(Locator.tag("pre"), Locator.attr("data-language", "sh"))).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("button", { name: "Copy Terminal" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("region", { name: "Request" })).toHaveAttribute("tabindex", "0")
      })
    ))

  test("the comparison table's section title sticks to the start as it scrolls", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.tag("span"), Locator.className("sticky"), Locator.text("Support"))).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("rowheader", { name: "Email" })).toHaveCount(1)
      })
    ))

  test("an unwrapped log's list is as wide as its longest line", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.tag("ol"), Locator.className("w-max"))).toHaveCount(1)
      })
    ))
})
