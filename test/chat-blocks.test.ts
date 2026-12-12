// The chat blocks: Markdown, sources, suggestions, reply actions, shimmer, plan, notices, attachments.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { Run } from "../src/index.ts"
import { Attachments, attachmentOf, formatBytes } from "../ui/attachments.ts"
import { Markdown, markdownTableLabel } from "../ui/markdown.ts"
import { MessageActions } from "../ui/message-actions.ts"
import { Plan } from "../ui/plan.ts"
import { noticeOf, RunNotice } from "../ui/run-notice.ts"
import { Shimmer } from "../ui/shimmer.ts"
import { Sources } from "../ui/sources.ts"
import { Suggestions } from "../ui/suggestions.ts"

const Msg = UiSchema.TaggedEnum({
  Picked: { value: Schema.String },
  Rated: { feedback: Schema.optionalKey(Schema.Literals(["good", "bad"])) },
  Regenerated: {},
  Retried: {},
  Removed: { id: Schema.String }
})

const sources = [
  { id: "a", title: "VirtualList", url: "https://example.com/virtual-list", site: "Docs", snippet: "Rows in view only." },
  { id: "b", title: "The log role", url: "javascript:alert(1)" }
]

const reply = `## Summary

It **follows** the end [1] and cites [2], but not [3].

- one
- [x] done

\`\`\`ts
const a = 1
\`\`\`

| Prop | Use |
| - | - |
| \`atEnd\` | At the bottom |

<script>alert("x")</script>

[safe](https://example.com) and [unsafe](javascript:alert(1)) and ![a chart](https://example.com/c.png)`

const Page = Html.component({
  name: "Page",
  model: Schema.Struct({
    picked: Schema.String,
    feedback: Schema.optionalKey(Schema.Literals(["good", "bad"])),
    regenerated: Schema.Number,
    retried: Schema.Number,
    files: Schema.Array(Schema.String)
  }),
  message: Msg
}).make({
  init: () => ({ picked: "", regenerated: 0, retried: 0, files: ["f1", "f2"] }),
  update: {
    Picked: ($, { value }) => ({ ...$.model, picked: value }),
    Rated: ($, { feedback }) => {
      const { feedback: _, ...rest } = $.model
      return feedback === undefined ? rest : { ...rest, feedback }
    },
    Regenerated: ($) => ({ ...$.model, regenerated: $.model.regenerated + 1 }),
    Retried: ($) => ({ ...$.model, retried: $.model.retried + 1 }),
    Removed: ($, { id }) => ({ ...$.model, files: $.model.files.filter((file) => file !== id) })
  },
  view: (h, model) =>
    h.main.children(
      Markdown(h, { key: "reply", source: reply, sources }),
      Markdown(h, { key: "nested", source: "# Nested\n\n| A |\n| - |\n| 1 |\n\n> | B |\n> | - |\n> | 2 |", headingOffset: 2 }),
      Sources(h, { sources }),
      Suggestions(h, { label: "Suggested prompts", items: [{ value: "Summarise", label: "Summarise it" }], onPick: (value) => Msg.Picked({ value }) }),
      MessageActions(h, {
        key: "actions",
        text: "Hello",
        onRegenerate: Msg.Regenerated(),
        ...(model.feedback === undefined ? {} : { feedback: model.feedback }),
        onFeedback: (feedback) => Msg.Rated(feedback === undefined ? {} : { feedback })
      }),
      Shimmer(h, { text: "Thinking…" }),
      Plan(h, {
        title: "Plan",
        tasks: [
          { id: "read", label: "Read", state: "done" },
          { id: "search", label: "Search", state: "working" },
          { id: "send", label: "Send", state: "pending" }
        ]
      }),
      RunNotice(h, { notice: { kind: "error", title: "Something went wrong", description: "Busy" }, onRetry: Msg.Retried() }),
      Attachments(h, {
        items: [
          { id: "f1", name: "notes.pdf", size: 2048, state: "uploading", progress: 0.4 },
          { id: "f2", name: "chart.png", size: 10, type: "image/png", state: "failed" }
        ].filter((item) => model.files.includes(item.id)) as never,
        onRemove: (id) => Msg.Removed({ id })
      }),
      h.output.attrs({
        "data-picked": model.picked,
        "data-feedback": model.feedback ?? "",
        "data-regenerated": String(model.regenerated),
        "data-retried": String(model.retried),
        "data-files": model.files.join(",")
      })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const button = (name: string) => HtmlLocator.role("button", { name })
const output = Locator.tag("output")

describe("Markdown", () => {
  test("renders blocks, code and tables, and never raw HTML or unsafe links", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("heading", { name: "Summary" })).toHaveCount(1)
        yield* p.expect(Locator.tag("strong")).toHaveText("follows")
        yield* p.expect(Locator.tag("figure")).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("columnheader", { name: "Prop" })).toHaveCount(1)
        yield* p.expect(Locator.tag("script")).toHaveCount(0)
        yield* p.expect(HtmlLocator.role("link", { name: "safe (opens in a new tab)" })).toHaveAttribute("target", "_blank")
        yield* p.expect(HtmlLocator.role("link", { name: "unsafe" })).toHaveCount(0)
        // Images are links, so a model's URL is never fetched.
        yield* p.expect(Locator.tag("img")).toHaveCount(0)
        yield* p.expect(HtmlLocator.role("link", { name: "Image: a chart (opens in a new tab)" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("checkbox")).toHaveAttribute("checked", "")
      })
    ))

  test("turns [n] into citations of the sources that exist, and links only to safe URLs", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("link", { name: "Source 1: VirtualList (opens in a new tab)" })).toHaveAttribute("href", "https://example.com/virtual-list")
        // An unsafe URL is cited as text, not a link.
        yield* p.expect(HtmlLocator.role("link", { name: "Source 2: The log role" })).toHaveCount(0)
        // Its name is visually hidden text, as a plain span's aria-label isn't read.
        yield* p.expect(Locator.attr("aria-label", "Source 2: The log role")).toHaveCount(0)
        yield* p.expect(Locator.and(Locator.className("sr-only"), Locator.text("Source 2: The log role"))).toHaveCount(1)
        yield* p.expect(Locator.text("[3]")).toHaveCount(1)
      })
    ))

  test("names each table's region by its position and columns, and can shift heading levels", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("region", { name: "Table: Prop, Use" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("region", { name: "Table 1 of 2: A" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("region", { name: "Table 2 of 2: B" })).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("h3"), Locator.text("Nested"))).toHaveCount(1)
        // The reply cites sources, so its heading's text sits in a span.
        yield* p.expect(Locator.inside(Locator.tag("h2"), Locator.text("Summary"))).toHaveCount(1)
        expect(markdownTableLabel({ position: 1, count: 1, columns: [] })).toBe("Table")
      })
    ))
})

describe("Sources", () => {
  test("folds the cards under a count", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.tag("summary")).toHaveCount(2)
        yield* p.expect(Locator.text("Used 2 sources")).toHaveCount(1)
        // Folded away, so read the card's name off it rather than the accessibility tree.
        yield* p.expect(Locator.and(Locator.tag("a"), Locator.attr("aria-label", "1. VirtualList, Docs (opens in a new tab)"))).toHaveCount(1)
        // An unsafe URL is a card, not a link.
        yield* p.expect(Locator.and(Locator.tag("a"), Locator.text("The log role"))).toHaveCount(0)
      })
    ))

  test("lists without bullets keep their list role, for Safari", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.tag("ol"), Locator.attr("role", "list"), Locator.className("sm:grid-cols-2"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("data-suggestions", ""), Locator.attr("role", "list"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("data-attachments", ""), Locator.attr("role", "list"))).toHaveCount(1)
      })
    ))
})

describe("Suggestions and actions", () => {
  test("a suggestion hands over its value; feedback toggles and clears; ask again", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(button("Summarise it"))
        yield* p.expect(output).toHaveAttribute("data-picked", "Summarise")
        yield* p.click(button("Good reply"))
        yield* p.expect(button("Good reply")).toHaveAttribute("aria-pressed", "true")
        yield* p.click(button("Bad reply"))
        yield* p.expect(button("Good reply")).toHaveAttribute("aria-pressed", "false")
        yield* p.expect(output).toHaveAttribute("data-feedback", "bad")
        yield* p.click(button("Bad reply"))
        yield* p.expect(output).toHaveAttribute("data-feedback", "")
        yield* p.click(button("Ask again"))
        yield* p.expect(output).toHaveAttribute("data-regenerated", "1")
        yield* p.expect(HtmlLocator.role("group", { name: "Reply actions" })).toHaveCount(1)
      })
    ))

  test("every reply action shows its name as a tooltip, the copy button too", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(button("Copy reply")).toHaveAttribute("title", "Copy reply")
        yield* p.expect(button("Ask again")).toHaveAttribute("title", "Ask again")
        yield* p.expect(button("Good reply")).toHaveAttribute("title", "Good reply")
      })
    ))
})

describe("Plan, notice and shimmer", () => {
  test("counts what's done and says each state in words", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.text("1 of 3 done")).toHaveCount(1)
        yield* p.expect(Locator.attr("data-task", "search")).toHaveText("Search, In progress")
        yield* p.expect(Locator.attr("data-shimmer", "")).toHaveText("Thinking…")
        yield* p.click(button("Try again"))
        yield* p.expect(output).toHaveAttribute("data-retried", "1")
      })
    ))

  test("noticeOf reads a failed or stopped run", () => {
    expect(noticeOf({ ...Run.initial, status: "failed", error: { message: "Rate limited" } })).toEqual({
      kind: "error",
      title: "Something went wrong",
      description: "Rate limited"
    })
    expect(noticeOf({ ...Run.initial, status: "cancelled" })?.kind).toBe("stopped")
    expect(noticeOf({ ...Run.initial, status: "done" })).toBeUndefined()
  })
})

describe("Attachments", () => {
  test("shows progress and failure in words, and removes by name", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("progressbar", { name: "Uploading notes.pdf" })).toHaveAttribute("aria-valuenow", "40")
        yield* p.expect(Locator.text("Upload failed")).toHaveCount(1)
        yield* p.click(button("Remove chart.png"))
        yield* p.expect(output).toHaveAttribute("data-files", "f1")
      })
    ))

  test("formats sizes and reads a file's facts", () => {
    expect(formatBytes(0)).toBe("0 B")
    expect(formatBytes(1536)).toBe("1.5 KB")
    expect(formatBytes(250000)).toBe("244 KB")
    expect(formatBytes(5 * 1024 ** 3)).toBe("5.0 GB")
    expect(attachmentOf({ name: "a.txt", size: 3, type: "" }, "x")).toEqual({ id: "x", name: "a.txt", size: 3, state: "uploading" })
  })
})
