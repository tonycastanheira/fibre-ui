// The agent blocks, on a page holding a run paused for an approval.
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { Run } from "../src/index.ts"
import { ActivityLog, activityOf } from "../ui/activity-log.ts"
import { ApprovalRequest } from "../ui/approval-request.ts"
import { ChatComposer, chatComposerRef } from "../ui/chat-composer.ts"
import { ChatMessage } from "../ui/chat-message.ts"
import { Reasoning } from "../ui/reasoning.ts"
import { formatJson, ToolCall } from "../ui/tool-call.ts"

const paused = Run.applyAll([
  { type: "RUN_STARTED", threadId: "t", runId: "1" },
  { type: "REASONING_MESSAGE_START", messageId: "think", role: "reasoning" },
  { type: "REASONING_MESSAGE_CONTENT", messageId: "think", delta: "Search, then email." },
  { type: "REASONING_MESSAGE_END", messageId: "think" },
  { type: "TOOL_CALL_START", toolCallId: "search", toolCallName: "search_docs" },
  { type: "TOOL_CALL_ARGS", toolCallId: "search", delta: `{"query":"scrolling"}` },
  { type: "TOOL_CALL_END", toolCallId: "search" },
  { type: "TOOL_CALL_RESULT", messageId: "r", toolCallId: "search", content: "3 pages" },
  { type: "TEXT_MESSAGE_START", messageId: "m", role: "assistant" },
  { type: "TEXT_MESSAGE_CONTENT", messageId: "m", delta: "Here is the summary." },
  { type: "TEXT_MESSAGE_END", messageId: "m" },
  { type: "TOOL_CALL_START", toolCallId: "email", toolCallName: "send_email" },
  { type: "TOOL_CALL_ARGS", toolCallId: "email", delta: `{"to":"team@example.com"}` },
  { type: "TOOL_CALL_END", toolCallId: "email" },
  {
    type: "RUN_FINISHED",
    threadId: "t",
    runId: "1",
    outcome: {
      type: "interrupt",
      interrupts: [{ id: "ok", reason: "approval", message: "May I email the team?", toolCallId: "email" }]
    }
  }
])

const Msg = UiSchema.TaggedEnum({
  Typed: { value: Schema.String },
  Sent: {},
  Stopped: {},
  Answered: { approved: Schema.Boolean },
  Reasoned: { value: Schema.String }
})

const Agent = Html.component({
  name: "Agent",
  model: Schema.Struct({
    run: Run.Run,
    draft: Schema.String,
    reason: Schema.String,
    sent: Schema.Array(Schema.String),
    resume: Schema.String
  }),
  message: Msg
}).make({
  init: () => ({ run: paused, draft: "", reason: "", sent: [], resume: "" }),
  update: {
    Typed: ($, { value }) => ({ ...$.model, draft: value }),
    Reasoned: ($, { value }) => ({ ...$.model, reason: value }),
    Sent: ($) => ({ ...$.model, draft: "", sent: [...$.model.sent, $.model.draft] }),
    Stopped: ($) => ({ ...$.model, run: { ...$.model.run, status: "cancelled" as const } }),
    Answered: ($, { approved }) => {
      const answered = Run.answer($.model.run, {
        interruptId: "ok",
        approved,
        reason: $.model.reason === "" ? undefined : $.model.reason
      })
      return $.set({ ...$.model, run: answered.run, resume: JSON.stringify(answered.resume) })
        .run(HtmlCommand.Focus.make({ ref: chatComposerRef() }).pipe(Command.asNoop))
    }
  },
  view: (h, model) => {
    const { run } = model
    const interrupt = run.interrupts[0]
    const call = (id: string) => run.items.find((item): item is Run.ToolCall => item._tag === "ToolCall" && item.id === id)
    return h.main.children(
      ...run.items.map((item) =>
        item._tag === "Message"
          ? ChatMessage(h, { key: item.id, message: item })
          : item._tag === "ToolCall"
          ? ToolCall(h, { call: item })
          : Reasoning(h, { reasoning: item })
      ),
      interrupt === undefined ? "" : ApprovalRequest(h, {
        interrupt,
        call: call("email"),
        onApprove: Msg.Answered({ approved: true }),
        onDeny: Msg.Answered({ approved: false }),
        reason: model.reason,
        onReason: (value) => Msg.Reasoned({ value })
      }),
      ChatComposer(h, {
        value: model.draft,
        onInput: (value) => Msg.Typed({ value }),
        onSend: Msg.Sent(),
        working: run.status === "working",
        onStop: Msg.Stopped()
      }),
      ActivityLog(h, { label: "Activity", activities: activityOf(run) }),
      h.output.attr("data-sent", model.sent.join("|")).attr("data-resume", model.resume)
    )
  }
})

const mount = HtmlPlay.make(Agent, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const button = (name: string) => HtmlLocator.role("button", { name })
const field = HtmlLocator.role("textbox", { name: "Message" })
const output = Locator.tag("output")

describe("ApprovalRequest", () => {
  test("is a region named by its question, showing what the tool would do", () =>
    play((p) =>
      Effect.gen(function*() {
        const region = HtmlLocator.role("region", { name: "Allow send_email?" })
        yield* p.expect(region).toHaveCount(1)
        yield* p.expect(Locator.text("May I email the team?")).toHaveCount(1)
        yield* p.expect(HtmlLocator.label("send_email arguments")).toHaveText(`{ "to": "team@example.com" }`)
        yield* p.expect(Locator.attr("data-tool-call", "email")).toHaveAttribute("data-state", "waiting")
      })
    ))

  test("approving runs the tool and hands focus to the message field", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(button("Approve"))
        yield* p.expect(HtmlLocator.role("region", { name: "Allow send_email?" })).toHaveCount(0)
        yield* p.expect(Locator.attr("data-tool-call", "email")).toHaveAttribute("data-state", "running")
        yield* p.expect(output).toHaveAttribute(
          "data-resume",
          JSON.stringify({ interruptId: "ok", status: "resolved", payload: { approved: true } })
        )
        yield* p.expect(field).toBeFocused()
      })
    ))

  test("denying sends the reason and marks the call denied", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.type(HtmlLocator.label("Reason (optional)"), "Wrong list")
        yield* p.click(button("Deny"))
        yield* p.expect(Locator.attr("data-tool-call", "email")).toHaveAttribute("data-state", "denied")
        yield* p.expect(Locator.attr("data-activity", "email")).toHaveText("Failed: send_emailDenied")
        yield* p.expect(output).toHaveAttribute(
          "data-resume",
          JSON.stringify({ interruptId: "ok", status: "resolved", payload: { approved: false, reason: "Wrong list" } })
        )
      })
    ))
})

describe("ToolCall, Reasoning and ChatMessage", () => {
  test("a tool call opens to its arguments and result", () =>
    play((p) =>
      Effect.gen(function*() {
        const search = Locator.attr("data-tool-call", "search")
        yield* p.expect(search).toHaveAttribute("data-state", "done")
        yield* p.expect(Locator.inside(search, Locator.tag("summary"))).toHaveText("search_docsDone")
        yield* p.expect(HtmlLocator.label("Result, search_docs")).toHaveText("3 pages")
      })
    ))

  test("a tool call's arguments and result scroll in named groups Tab can reach", () =>
    play((p) =>
      Effect.gen(function*() {
        const search = Locator.attr("data-tool-call", "search")
        // Closed, the call's content isn't rendered, so match the region by its attributes.
        const region = (name: string) => Locator.and(Locator.attr("role", "group"), Locator.attr("aria-label", name), Locator.attr("tabindex", "0"))
        yield* p.expect(Locator.inside(search, region("Result, search_docs"))).toHaveText("3 pages")
        yield* p.expect(Locator.inside(search, region("Arguments, search_docs"))).toHaveCount(1)
        yield* p.expect(Locator.inside(search, Locator.and(Locator.tag("pre"), Locator.attr("aria-label")))).toHaveCount(0)
      })
    ))

  test("reasoning is folded behind a line saying it has finished", () =>
    play((p) =>
      p.expect(Locator.and(Locator.attr("data-reasoning", "think"), Locator.tag("details"))).toHaveCount(1)
    ))

  test("a finished reply names its speaker for screen readers and offers a copy", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.className("sr-only"), Locator.text("Assistant said:"))).toHaveCount(1)
        yield* p.expect(button("Copy reply")).toHaveCount(1)
      })
    ))
})

describe("ChatComposer", () => {
  test("Enter sends, Shift+Enter doesn't, and an empty draft never does", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.keydown(field, "Enter")
        yield* p.expectIgnored()
        yield* p.type(field, "Hello")
        yield* p.keydown(field, "Enter", { shift: true })
        yield* p.expectIgnored()
        yield* p.keydown(field, "Enter", { composing: true })
        yield* p.expectIgnored()
        yield* p.expect(output).toHaveAttribute("data-sent", "")
        yield* p.keydown(field, "Enter")
        yield* p.expect(output).toHaveAttribute("data-sent", "Hello")
        yield* p.expect(field).toHaveValue("")
      })
    ))

  test("shows a full-strength focus outline round the box while the field has focus", () =>
    play((p) =>
      Effect.gen(function*() {
        const composer = Locator.attr("data-chat-composer")
        yield* p.expect(Locator.and(composer, Locator.className("has-[textarea:focus-visible]:outline-ring"))).toHaveCount(1)
        yield* p.expect(Locator.and(composer, Locator.className("focus-within:ring-ring/40"))).toHaveCount(0)
      })
    ))
})

test("formatJson indents JSON and leaves half-streamed text alone", () => {
  expect(formatJson(`{"a":1}`)).toBe(`{\n  "a": 1\n}`)
  expect(formatJson(`{"a":`)).toBe(`{"a":`)
})

describe("ActivityLog", () => {
  test("says each line's state in words, as its icon is hidden", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.attr("data-activity", "email")).toHaveText("Waiting for you: send_emailNeeds your approval")
        yield* p.expect(Locator.and(Locator.className("sr-only"), Locator.text("Waiting for you: "))).toHaveCount(1)
      })
    ))
})

describe("activityOf", () => {
  test("lists the tool calls in order, then the steps still under way", () => {
    const working = Run.apply(paused, { type: "STEP_STARTED", stepName: "answer" })
    expect(activityOf(working).map(({ detail, id, state }) => [id, state, detail])).toEqual([
      ["search", "done", "Done"],
      ["email", "waiting", "Needs your approval"],
      ["step:answer", "working", undefined]
    ])
  })
})
