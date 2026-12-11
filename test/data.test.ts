// The data and chart components: each says what it shows in words, as well as drawing it.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { ActivityFeed } from "../ui/activity-feed.ts"
import { AreaChart } from "../ui/area-chart.ts"
import { BulletChart } from "../ui/bullet-chart.ts"
import { CalendarHeatmap } from "../ui/calendar-heatmap.ts"
import { diffLines, DiffViewer } from "../ui/diff-viewer.ts"
import { DonutChart } from "../ui/donut-chart.ts"
import { FunnelChart } from "../ui/funnel-chart.ts"
import { Gauge } from "../ui/gauge.ts"
import { Heatmap } from "../ui/heatmap.ts"
import { JsonViewer } from "../ui/json-viewer.ts"
import { Leaderboard } from "../ui/leaderboard.ts"
import { LogViewer } from "../ui/log-viewer.ts"
import { RadarChart } from "../ui/radar-chart.ts"
import { ScatterChart } from "../ui/scatter-chart.ts"
import { UserCard } from "../ui/user-card.ts"

const Page = Html.component({ name: "Page", model: Schema.Struct({}), message: UiSchema.TaggedEnum({}) }).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.main.children(
      AreaChart(h, {
        title: "Visits",
        summary: "Up all week.",
        stacked: true,
        series: [{ key: "web", label: "Web" }, { key: "app", label: "App" }],
        data: [{ label: "Mon", values: { web: 10, app: 5 } }, { label: "Tue", values: { web: 12, app: 8 } }]
      }),
      DonutChart(h, {
        title: "Plans",
        summary: "Most are on Team.",
        slices: [{ label: "Team", value: 60 }, { label: "Free", value: 30 }, { label: "Company", value: 10 }]
      }),
      ScatterChart(h, { title: "Price and sales", summary: "Cheaper sells more.", xLabel: "Price", yLabel: "Sales", points: [{ label: "A", x: 5, y: 40 }, { label: "B", x: 20, y: 10 }] }),
      ScatterChart(h, { title: "Mixed", summary: "One group.", xLabel: "X", yLabel: "Y", points: [{ label: "C", x: 1, y: 1 }, { label: "D", x: 2, y: 2, group: "Late" }] }),
      RadarChart(h, { title: "Ratings", summary: "B is faster.", axes: ["Speed", "Price", "Support"], max: 5, series: [{ key: "a", label: "A", values: [3, 4, 5] }] }),
      FunnelChart(h, { title: "Sign-ups", steps: [{ label: "Visited", value: 1000 }, { label: "Signed up", value: 250 }, { label: "Paid", value: 50 }] }),
      Heatmap(h, { title: "By hour", rows: ["Mon", "Tue"], columns: ["9", "10"], values: [[1, 5], [3, 0]] }),
      Gauge(h, { label: "Response time", value: 180, max: 600, format: (v) => `${v} ms`, bands: [{ to: 200, label: "Good", color: "var(--chart-2)" }, { to: 600, label: "Slow", color: "var(--chart-4)" }] }),
      CalendarHeatmap(h, { title: "Commits", summary: "Busy in March.", from: "2026-03-01", to: "2026-04-30", days: [{ date: "2026-03-02", value: 4 }, { date: "2026-03-09", value: 9 }, { date: "2026-04-01", value: 2 }] }),
      JsonViewer(h, { label: "Response", value: { id: 1, name: "Ada", tags: ["a", "b"], meta: { ok: true, note: null } } }),
      DiffViewer(h, { title: "theme.ts", before: "a\nb\nc", after: "a\nB\nc\nd" }),
      LogViewer(h, { label: "Build log", levels: ["warn", "error"], lines: [{ time: "10:01", level: "info", message: "Start" }, { time: "10:02", level: "error", message: "Failed" }] }),
      Leaderboard(h, { label: "Top customers", entries: [{ id: "b", name: "Bea Ruiz", value: 40 }, { id: "a", name: "Ada Lee", value: 90 }, { id: "c", name: "Cy", value: 40 }] }),
      BulletChart(h, { label: "Quota", value: 72, target: 80, max: 100, ranges: [50, 75] }),
      ActivityFeed(h, { label: "Activity", items: [{ id: "1", actor: "Ada Lee", action: "closed an issue", time: "2 hours ago", datetime: "2026-12-11T08:00:00Z" }] }),
      UserCard(h, { name: "Ada Lee", role: "Engineer", facts: [{ label: "Team", value: "Platform" }] })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("charts", () => {
  test("each chart is one named image with its numbers in a table", () =>
    play((p) =>
      Effect.gen(function*() {
        for (const name of ["Visits. Up all week.", "Plans. Most are on Team.", "Price and sales. Cheaper sells more.", "Ratings. B is faster.", "Commits. Busy in March."]) {
          yield* p.expect(HtmlLocator.role("img", { name })).toHaveCount(1)
        }
        // A Total column: the stacked area chart's, and the calendar's month totals.
        yield* p.expect(Locator.and(Locator.tag("th"), Locator.text("Total"))).toHaveCount(2)
        // The donut's shares.
        yield* p.expect(Locator.and(Locator.tag("td"), Locator.text("60%"))).toHaveCount(1)
        // March and April, each with its total.
        yield* p.expect(Locator.and(Locator.tag("td"), Locator.text("13"))).toHaveCount(1)
      })
    ))

  test("a scatter legend matches its points when the first point has no group", () =>
    play((p) =>
      Effect.gen(function*() {
        // "Late" is the second group after the ungrouped one, so its points and its swatch are squares.
        yield* p.expect(Locator.and(Locator.tag("rect"), Locator.attr("x", "2.5"), Locator.attr("y", "3"))).toHaveCount(1)
      })
    ))

  test("the funnel writes each step's conversion", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.text("25% of the step before")).toHaveCount(1)
        yield* p.expect(Locator.text("20% of the step before")).toHaveCount(1)
      })
    ))

  test("the heatmap is a table with every number in it", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("rowheader", { name: "Tue" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("table", { name: "By hour" })).toHaveCount(1)
      })
    ))

  test("the heatmap scrolls in a named box keyboard users can focus", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("region", { name: "By hour" })).toHaveAttribute("tabindex", "0")
      })
    ))

  test("the gauge and bullet chart are meters that say it in words", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("meter", { name: "Response time" })).toHaveAttribute("aria-valuetext", "180 ms, Good")
        yield* p.expect(HtmlLocator.role("meter", { name: "Quota" })).toHaveAttribute("aria-valuetext", "72, target 80")
      })
    ))
})

describe("data display", () => {
  test("diffLines reads an empty text as no lines, so a new file is all added", () => {
    expect(diffLines({ before: "", after: "a\nb" }).map((line) => line.kind)).toEqual(["added", "added"])
    expect(diffLines({ before: "a", after: "" }).map((line) => line.kind)).toEqual(["removed"])
  })

  test("diffLines keeps, adds and removes by line", () => {
    expect(diffLines({ before: "a\nb\nc", after: "a\nB\nc\nd" }).map((line) => `${line.kind}:${line.text}`)).toEqual([
      "same:a",
      "removed:b",
      "added:B",
      "same:c",
      "added:d"
    ])
    expect(diffLines({ before: "", after: "" })).toEqual([])
  })

  test("the diff viewer says Added and Removed, and counts them", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.text("Added: ")).toHaveCount(2)
        yield* p.expect(Locator.text("Removed: ")).toHaveCount(1)
        yield* p.expect(Locator.text("+2")).toHaveCount(1)
      })
    ))

  test("the diff viewer heads its line numbers and scrolls in a named, focusable box", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("columnheader", { name: "Old line" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("columnheader", { name: "New line" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("region", { name: "theme.ts" })).toHaveAttribute("tabindex", "0")
      })
    ))

  test("the JSON viewer opens the first level and counts what's closed", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.text("{4 keys}")).toHaveCount(1)
        yield* p.expect(Locator.text("[2 items]")).toHaveCount(1)
        yield* p.expect(Locator.text('"Ada"')).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("details"), Locator.attr("open", ""))).toHaveCount(1)
      })
    ))

  test("the log viewer filters by level and names it in words", () =>
    play((p) =>
      Effect.gen(function*() {
        const log = HtmlLocator.role("region", { name: "Build log" })
        yield* p.expect(log).toHaveAttribute("tabindex", "0")
        yield* p.expect(Locator.attr("data-level", "error")).toHaveCount(1)
        yield* p.expect(Locator.attr("data-level", "info")).toHaveCount(0)
      })
    ))

  test("the leaderboard ranks highest first, ties sharing a rank", () =>
    play((p) =>
      Effect.gen(function*() {
        const board = HtmlLocator.role("list", { name: "Top customers" })
        yield* p.expect(board).toHaveCount(1)
        yield* p.expect(Locator.text("Rank ")).toHaveCount(3)
        yield* p.expect(Locator.and(Locator.tag("li"), Locator.text("Rank 1"))).toHaveCount(0)
      })
    ))

  test("lists without bullets keep their list role, for Safari", () =>
    play((p) =>
      Effect.gen(function*() {
        for (const name of ["Top customers", "Activity"]) {
          yield* p.expect(Locator.and(Locator.attr("role", "list"), Locator.attr("aria-label", name))).toHaveCount(1)
        }
        // The leaderboard, the funnel's steps and the log's lines.
        yield* p.expect(Locator.and(Locator.tag("ol"), Locator.attr("role", "list"))).toHaveCount(3)
        // The JSON viewer's root, and its object, array and nested object.
        yield* p.expect(Locator.and(Locator.tag("ul"), Locator.attr("role", "list"), Locator.className("pl-2"))).toHaveCount(3)
      })
    ))

  test("the feed and the card read as people and times", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.tag("time"), Locator.attr("datetime", "2026-12-11T08:00:00Z"))).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("heading", { name: "Ada Lee", level: 3 })).toHaveCount(1)
      })
    ))
})
