// Regressions from testing the agent blocks in a browser: names, reading
// order, right-to-left classes and the composer's Enter while working.
// Layout-only fixes (chip padding, the tool call's wrapping row, the message
// list opening at its newest message) were checked in Chromium.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import type { Run } from "../src/index.ts"
import { ApprovalRequest } from "../ui/approval-request.ts"
import { Attachments } from "../ui/attachments.ts"
import { ChatComposer } from "../ui/chat-composer.ts"
import { ChatMessage } from "../ui/chat-message.ts"
import { Markdown } from "../ui/markdown.ts"
import { Plan } from "../ui/plan.ts"
import { Reasoning } from "../ui/reasoning.ts"
import { Sources } from "../ui/sources.ts"
import { Suggestions } from "../ui/suggestions.ts"
import { ToolCall } from "../ui/tool-call.ts"

const Msg = UiSchema.TaggedEnum({ Typed: { value: Schema.String }, Sent: {}, Stopped: {}, Noop: {} })

const call = (id: string, name: string): Run.ToolCall => ({
  _tag: "ToolCall",
  id,
  name,
  args: `{"to":"team"}`,
  state: "done",
  result: "sent"
})

const Page = Html.component({
  name: "QaAgentPage",
  model: Schema.Struct({ draft: Schema.String, sent: Schema.Number, working: Schema.Boolean, typed: Schema.Number }),
  message: Msg
}).make({
  init: () => ({ draft: "", sent: 0, working: false, typed: 0 }),
  update: {
    Typed: ($, { value }) => ({ ...$.model, draft: value, typed: $.model.typed + 1 }),
    Sent: ($) => ({ ...$.model, draft: "", sent: $.model.sent + 1, working: true }),
    Stopped: ($) => ({ ...$.model, working: false }),
    Noop: ($) => $.model
  },
  view: (h, model) =>
    h.main.children(
      ToolCall(h, { call: call("a", "send_email"), open: true }),
      ToolCall(h, { call: call("b", "send_email"), title: "Email the team", open: true }),
      ApprovalRequest(h, {
        interrupt: { id: "i", reason: "approval", message: "Send it?", toolCallId: "a" },
        call: call("a", "send_email"),
        onApprove: Msg.Noop(),
        onDeny: Msg.Noop(),
        onReason: () => Msg.Noop()
      }),
      Sources(h, {
        open: true,
        sources: [{ id: "s", title: "Leave policy", url: "https://example.com/leave", site: "Handbook", snippet: "Four weeks' notice." }]
      }),
      Attachments(h, { items: [{ id: "f", name: "a.pdf", size: 10, state: "ready" }] }),
      Plan(h, { title: "Plan", tasks: [{ id: "t", label: "Read", state: "done" }] }),
      Reasoning(h, { reasoning: { _tag: "Reasoning", id: "r", text: "Thinking it over.", streaming: false } }),
      ChatMessage(h, { key: "m", message: { _tag: "Message", id: "m", role: "user", text: "Hi", streaming: false } }),
      Markdown(h, { key: "md", source: "- one\n\n> quoted" }),
      Suggestions(h, { label: "Suggested prompts", items: [{ value: "Go" }], onPick: () => Msg.Noop() }),
      ChatComposer(h, {
        value: model.draft,
        onInput: (value) => Msg.Typed({ value }),
        onSend: Msg.Sent(),
        working: model.working,
        onStop: Msg.Stopped(),
        onFiles: () => Msg.Noop()
      }),
      h.output.attr("data-sent", String(model.sent)).attr("data-typed", String(model.typed))
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const has = (name: string) => Locator.className(name)

describe("ToolCall", () => {
  test("names its scrolling boxes for the call, as groups, so two calls of one tool aren't two landmarks with one name", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("group", { name: "Arguments, send_email" })).toHaveAttribute("tabindex", "0")
        yield* p.expect(HtmlLocator.role("group", { name: "Result, Email the team" })).toHaveText("sent")
        yield* p.expect(Locator.and(Locator.attr("role", "region"), Locator.attr("aria-label", "Arguments"))).toHaveCount(0)
      })
    ))

  test("keeps JSON left to right, and sets a title for people in the body font", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.tag("pre"), Locator.attr("dir", "ltr"))).toHaveCount(5)
        yield* p.expect(Locator.and(Locator.text("Email the team"), has("font-mono"))).toHaveCount(0)
        yield* p.expect(Locator.and(Locator.text("send_email"), has("font-mono"))).toHaveCount(1)
        // Each call's chevron points the other way in a right-to-left layout.
        yield* p.expect(Locator.inside(Locator.tag("summary"), has("rtl:rotate-90"))).toHaveCount(3)
      })
    ))
})

describe("ApprovalRequest", () => {
  test("names the arguments box, which a `pre` can't be, and draws the reason field as an input", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("group", { name: "send_email arguments" })).toHaveAttribute("tabindex", "0")
        yield* p.expect(Locator.and(Locator.tag("pre"), Locator.attr("aria-label"))).toHaveCount(0)
        yield* p.expect(Locator.and(HtmlLocator.role("textbox", { name: "Reason (optional)" }), has("focus-visible:border-ring")))
          .toHaveCount(1)
      })
    ))
})

describe("Sources", () => {
  test("puts the link's words in its name's order, with the snippet outside the link", () =>
    play((p) =>
      Effect.gen(function*() {
        const link = HtmlLocator.role("link", { name: "1. Leave policy, Handbook (opens in a new tab)" })
        yield* p.expect(link).toHaveText("1 Leave policy Handbook")
        yield* p.expect(Locator.inside(link, Locator.text("Four weeks' notice."))).toHaveCount(0)
        yield* p.expect(Locator.text("Four weeks' notice.")).toHaveCount(1)
        yield* p.expect(has("rtl:group-open/sources:-rotate-90")).toHaveCount(1)
      })
    ))
})

describe("right-to-left", () => {
  test("uses logical sides, so the blocks mirror", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.attr("data-attachment", "f"), has("ps-2"), has("pe-2.5"))).toHaveCount(1)
        yield* p.expect(has("rtl:group-open/plan:-rotate-90")).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("span"), has("ms-auto"), Locator.text("1 of 1 done"))).toHaveCount(1)
        yield* p.expect(has("border-s-2")).toHaveCount(2)
        yield* p.expect(Locator.and(Locator.attr("data-role", "user"), has("ms-auto"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("ul"), has("ps-6"))).toHaveCount(1)
        yield* p.expect(Locator.and(HtmlLocator.role("button", { name: "Go" }), has("text-start"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("data-attach"), has("me-auto"))).toHaveCount(1)
      })
    ))
})

describe("ChatComposer", () => {
  test("the attach button shows the full-strength focus outline for keyboard focus", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.attr("data-attach"), has("has-[input:focus-visible]:outline-ring"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("data-attach"), has("focus-within:ring-2"))).toHaveCount(0)
      })
    ))

  test("Enter while the agent works keeps the draft rather than adding a line", () =>
    play((p) =>
      Effect.gen(function*() {
        const field = HtmlLocator.role("textbox", { name: "Message" })
        const output = Locator.tag("output")
        yield* p.type(field, "First")
        yield* p.keydown(field, "Enter")
        yield* p.expect(output).toHaveAttribute("data-sent", "1")
        yield* p.type(field, "Next")
        yield* p.expect(field).toHaveValue("Next")
        // Handled with the same draft, so the key is cancelled and nothing is sent.
        yield* p.keydown(field, "Enter")
        yield* p.expect(Locator.and(output, Locator.attr("data-typed", "0"))).toHaveCount(0)
        yield* p.expect(output).toHaveAttribute("data-sent", "1")
        yield* p.expect(field).toHaveValue("Next")
      })
    ))
})
