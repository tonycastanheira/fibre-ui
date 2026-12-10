// The dev page: a chat against a mock agent, to see the components in a real
// browser. The agent replays AG-UI events, a word at a time, through `Run`:
// it thinks, searches, then asks before it sends an email.
import "./app.css"
import { Effect, Layer, Schema } from "effect"
import type { AgUiSchema } from "effect/ai"
import { Command, UiSchema } from "effect/ui"
import { BrowserHost, Html, HtmlCommand } from "effect/ui/html"
import { Run, Theme } from "fibre-ui"
import { ActivityLog, activityOf } from "#ui/activity-log"
import { AgentStatus } from "#ui/agent-status"
import { ApprovalRequest } from "#ui/approval-request"
import { ChatAnnouncer } from "#ui/chat-announcer"
import { ChatComposer, chatComposerRef } from "#ui/chat-composer"
import { ChatMessage } from "#ui/chat-message"
import { MessageList, messageListRef } from "#ui/message-list"
import { Reasoning } from "#ui/reasoning"
import { ToolCall } from "#ui/tool-call"

const style = document.createElement("style")
style.textContent = Theme.toCss({ theme: Theme.fibre, isDefault: true })
document.head.append(style)

type Event = AgUiSchema.Event

const lorem =
  "Fibre UI keeps the end of the conversation in view while a reply streams in, the way a chat should. " +
  "Scroll up while this is still being written and it stops following you, so you can read in peace. "

const words = (text: string) => text.split(/(?<= )/)

const say = (id: string, text: string): ReadonlyArray<Event> => [
  { type: "TEXT_MESSAGE_START", messageId: id, role: "assistant" },
  ...words(text).map((delta): Event => ({ type: "TEXT_MESSAGE_CONTENT", messageId: id, delta })),
  { type: "TEXT_MESSAGE_END", messageId: id }
]

// The first run: think, search, then stop to ask before emailing.
const ask = (turn: number): ReadonlyArray<Event> => {
  const id = `a${turn}`
  return [
    { type: "RUN_STARTED", threadId: "dev", runId: id },
    { type: "STEP_STARTED", stepName: "plan" },
    { type: "REASONING_MESSAGE_START", messageId: `${id}-think`, role: "reasoning" },
    ...words("The person wants a summary. I should search the docs first, then email it, which needs their approval.")
      .map((delta): Event => ({ type: "REASONING_MESSAGE_CONTENT", messageId: `${id}-think`, delta })),
    { type: "REASONING_MESSAGE_END", messageId: `${id}-think` },
    { type: "STEP_FINISHED", stepName: "plan" },
    { type: "STEP_STARTED", stepName: "answer" },
    { type: "TOOL_CALL_START", toolCallId: `${id}-search`, toolCallName: "search_docs" },
    { type: "TOOL_CALL_ARGS", toolCallId: `${id}-search`, delta: `{"query":"scrolling",` },
    { type: "TOOL_CALL_ARGS", toolCallId: `${id}-search`, delta: `"limit":3}` },
    { type: "TOOL_CALL_END", toolCallId: `${id}-search` },
    { type: "TOOL_CALL_RESULT", messageId: `${id}-r1`, toolCallId: `${id}-search`, content: "3 pages found" },
    ...say(id, lorem.repeat(3)),
    { type: "TOOL_CALL_START", toolCallId: `${id}-email`, toolCallName: "send_email" },
    { type: "TOOL_CALL_ARGS", toolCallId: `${id}-email`, delta: `{"to":"team@example.com","subject":"Scrolling notes"}` },
    { type: "TOOL_CALL_END", toolCallId: `${id}-email` },
    { type: "STEP_FINISHED", stepName: "answer" },
    {
      type: "RUN_FINISHED",
      threadId: "dev",
      runId: id,
      outcome: {
        type: "interrupt",
        interrupts: [{
          id: `${id}-ok`,
          reason: "approval",
          message: "May I email this summary to team@example.com?",
          toolCallId: `${id}-email`
        }]
      }
    }
  ]
}

// The run that continues from the answer.
const resume = (turn: number, approved: boolean): ReadonlyArray<Event> => {
  const id = `a${turn}`
  return [
    { type: "RUN_STARTED", threadId: "dev", runId: `${id}-resume` },
    ...(approved
      ? [
        { type: "TOOL_CALL_RESULT", messageId: `${id}-r2`, toolCallId: `${id}-email`, content: "Sent" } as const,
        ...say(`${id}-after`, "Done: I emailed the summary to the team.")
      ]
      : say(`${id}-after`, "All right, I won't send it.")),
    { type: "RUN_FINISHED", threadId: "dev", runId: `${id}-resume` }
  ]
}

const Msg = UiSchema.TaggedEnum({
  Typed: { value: Schema.String },
  Sent: {},
  Stopped: {},
  Streamed: { epoch: Schema.Number, index: Schema.Number },
  Answered: { approved: Schema.Boolean },
  Reasoned: { value: Schema.String },
  Scrolled: { atEnd: Schema.Boolean },
  Jumped: {}
})

// Waits a little, then hands the next event to `update`.
const Next = Command.make("dev/Next", { args: { epoch: Schema.Number, index: Schema.Number } }, ({ epoch, index }) =>
  Effect.sleep("25 millis").pipe(Effect.as(Msg.Streamed({ epoch, index }))))

const Chat = Html.component({
  name: "Chat",
  model: Schema.Struct({
    run: Run.Run,
    draft: Schema.String,
    reason: Schema.String,
    turn: Schema.Number,
    // Each script gets a new epoch, so stopping drops the events still on their way.
    epoch: Schema.Number,
    script: Schema.Array(Schema.Unknown),
    atEnd: Schema.Boolean,
    jump: Schema.Number,
    announced: Schema.optionalKey(Schema.String)
  }),
  message: Msg
}).make({
  init: () => ({ run: Run.initial, draft: "", reason: "", turn: 0, epoch: 0, script: [], atEnd: true, jump: 0 }),
  update: {
    Typed: ($, { value }) => ({ ...$.model, draft: value }),
    Reasoned: ($, { value }) => ({ ...$.model, reason: value }),
    Sent: ($) => {
      const text = $.model.draft.trim()
      if ($.model.run.status === "working" || text === "") return $.model
      const turn = $.model.turn + 1
      const asked = Run.applyAll([
        { type: "TEXT_MESSAGE_START", messageId: `u${turn}`, role: "user" },
        { type: "TEXT_MESSAGE_CONTENT", messageId: `u${turn}`, delta: text },
        { type: "TEXT_MESSAGE_END", messageId: `u${turn}` }
      ], $.model.run)
      const epoch = $.model.epoch + 1
      // Sending takes the reader to the bottom, wherever they were.
      return $.set({ ...$.model, run: asked, draft: "", turn, epoch, script: ask(turn), jump: $.model.jump + 1 })
        .run(Next.make({ epoch, index: 0 }))
    },
    Stopped: ($) => {
      const run = Run.apply($.model.run, { type: "RUN_FINISHED", threadId: "dev", runId: "stop", outcome: { type: "cancelled" } })
      const said = Run.announcement({ before: $.model.run, after: run })
      return { ...$.model, run, epoch: $.model.epoch + 1, script: [], ...(said === undefined ? {} : { announced: said }) }
    },
    Answered: ($, { approved }) => {
      const interrupt = $.model.run.interrupts[0]
      if (interrupt === undefined) return $.model
      const reason = $.model.reason.trim()
      // A real app sends `resume` in the next run's RunAgentInput.
      const answered = Run.answer($.model.run, { interruptId: interrupt.id, approved, reason: reason === "" ? undefined : reason })
      const epoch = $.model.epoch + 1
      // The card goes away with the answer, so focus goes back to the message field.
      return $.set({ ...$.model, run: answered.run, reason: "", epoch, script: resume($.model.turn, approved) })
        .run(Next.make({ epoch, index: 0 }))
        .run(HtmlCommand.Focus.make({ ref: chatComposerRef() }).pipe(Command.asNoop))
    },
    Streamed: ($, { epoch, index }) => {
      const event = $.model.script[index] as Event | undefined
      if (epoch !== $.model.epoch || event === undefined) return $.model
      const run = Run.apply($.model.run, event)
      const said = Run.announcement({ before: $.model.run, after: run })
      const next = { ...$.model, run, ...(said === undefined ? {} : { announced: said }) }
      return index + 1 < $.model.script.length ? $.set(next).run(Next.make({ epoch, index: index + 1 })) : next
    },
    Scrolled: ($, { atEnd }) => ({ ...$.model, atEnd }),
    Jumped: ($) =>
      $.set({ ...$.model, jump: $.model.jump + 1 })
        .run(HtmlCommand.Focus.make({ ref: messageListRef("chat") }).pipe(Command.asNoop))
  },
  view: (h, model) => {
    const { run } = model
    const items = run.items
    const interrupt = run.interrupts[0]
    const asking = interrupt === undefined
      ? undefined
      : items.find((item): item is Run.ToolCall => item._tag === "ToolCall" && item.id === interrupt.toolCallId)
    const header = run.status === "idle" || run.status === "cancelled"
      ? ""
      : AgentStatus(h, { state: run.status === "working" ? "working" : run.status === "waiting" ? "waiting" : run.status === "done" ? "done" : "failed" })
    return h.div.class("mx-auto grid h-dvh max-w-5xl grid-cols-[1fr_16rem] gap-4 p-4 font-sans").children(
      h.main.class("flex min-h-0 flex-col gap-3").children(
        h.header.class("flex items-center justify-between").children(
          h.h1.class("text-lg font-semibold").children("Fibre UI dev page"),
          header
        ),
        MessageList(h, {
          key: "chat",
          label: "Conversation",
          keys: items.map((item) => item.id),
          atEnd: model.atEnd,
          jump: model.jump,
          onScrolled: (atEnd) => Msg.Scrolled({ atEnd }),
          onJump: Msg.Jumped(),
          class: "flex-1 rounded-lg border bg-card",
          item: (index) => {
            const item = items[index]!
            return item._tag === "Message"
              ? ChatMessage(h, { key: item.id, message: item })
              : item._tag === "ToolCall"
              ? ToolCall(h, { call: item })
              : Reasoning(h, { reasoning: item })
          }
        }),
        interrupt === undefined ? "" : ApprovalRequest(h, {
          interrupt,
          call: asking,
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
        })
      ),
      h.aside.class("grid content-start gap-3 pt-10").children(
        h.h2.class("text-sm font-semibold").children("Activity"),
        ActivityLog(h, { label: "Activity", activities: activityOf(run) })
      ),
      ChatAnnouncer(h, { text: model.announced })
    )
  }
})

Effect.runFork(Layer.launch(BrowserHost.mount(Chat, {}, document.getElementById("app")!)))
