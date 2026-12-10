// The dev page: a chat against a mock agent, to see the components in a real
// browser. The agent replays AG-UI events, a word at a time, through `Run`.
import "./app.css"
import { Effect, Layer, Schema } from "effect"
import type { AgUiSchema } from "effect/ai"
import { Command, UiSchema } from "effect/ui"
import { BrowserHost, Html, HtmlCommand } from "effect/ui/html"
import { Run, Theme } from "fibre-ui"
import { AgentStatus } from "#ui/agent-status"
import { buttonVariants } from "#ui/button"
import { ChatAnnouncer } from "#ui/chat-announcer"
import { CodeBlock } from "#ui/code-block"
import { MessageList, messageListRef } from "#ui/message-list"

const style = document.createElement("style")
style.textContent = Theme.toCss({ theme: Theme.fibre, isDefault: true })
document.head.append(style)

const lorem =
  "Fibre UI keeps the end of the conversation in view while a reply streams in, the way a chat should. " +
  "Scroll up while this is still being written and it stops following you, so you can read in peace. " +
  "A button then offers to take you back to the latest message. "

// One reply: a step, a tool call that answers, then a long message a word at a time.
const reply = (turn: number): ReadonlyArray<AgUiSchema.Event> => {
  const id = `a${turn}`
  const words = (lorem.repeat(4) + `That was reply ${turn}.`).split(/(?<= )/)
  return [
    { type: "RUN_STARTED", threadId: "dev", runId: id },
    { type: "STEP_STARTED", stepName: "answer" },
    { type: "TOOL_CALL_START", toolCallId: `${id}-tool`, toolCallName: "search_docs" },
    { type: "TOOL_CALL_ARGS", toolCallId: `${id}-tool`, delta: `{"query":"scrolling"}` },
    { type: "TOOL_CALL_END", toolCallId: `${id}-tool` },
    { type: "TOOL_CALL_RESULT", messageId: `${id}-r`, toolCallId: `${id}-tool`, content: "3 pages" },
    { type: "TEXT_MESSAGE_START", messageId: id, role: "assistant" },
    ...words.map((delta): AgUiSchema.Event => ({ type: "TEXT_MESSAGE_CONTENT", messageId: id, delta })),
    { type: "TEXT_MESSAGE_END", messageId: id },
    { type: "STEP_FINISHED", stepName: "answer" },
    { type: "RUN_FINISHED", threadId: "dev", runId: id }
  ]
}

const Msg = UiSchema.TaggedEnum({
  Typed: { value: Schema.String },
  Sent: {},
  Streamed: { turn: Schema.Number, index: Schema.Number },
  Scrolled: { atEnd: Schema.Boolean },
  Jumped: {}
})

// Waits a little, then hands the next event to `update`.
const Next = Command.make("dev/Next", { args: { turn: Schema.Number, index: Schema.Number } }, ({ index, turn }) =>
  Effect.sleep("30 millis").pipe(Effect.as(Msg.Streamed({ turn, index }))))

const Chat = Html.component({
  name: "Chat",
  model: Schema.Struct({
    run: Run.Run,
    draft: Schema.String,
    turn: Schema.Number,
    atEnd: Schema.Boolean,
    jump: Schema.Number,
    announced: Schema.optionalKey(Schema.String)
  }),
  message: Msg
}).make({
  init: () => ({ run: Run.initial, draft: "", turn: 0, atEnd: true, jump: 0 }),
  update: {
    Typed: ($, { value }) => ({ ...$.model, draft: value }),
    Sent: ($) => {
      if ($.model.run.status === "working") return $.model
      const turn = $.model.turn + 1
      const text = $.model.draft.trim() === "" ? "Tell me about scrolling." : $.model.draft.trim()
      const asked = Run.applyAll([
        { type: "TEXT_MESSAGE_START", messageId: `u${turn}`, role: "user" },
        { type: "TEXT_MESSAGE_CONTENT", messageId: `u${turn}`, delta: text },
        { type: "TEXT_MESSAGE_END", messageId: `u${turn}` }
      ], $.model.run)
      // Sending takes the reader to the bottom, wherever they were.
      return $.set({ ...$.model, run: asked, draft: "", turn, jump: $.model.jump + 1 }).run(Next.make({ turn, index: 0 }))
    },
    Streamed: ($, { index, turn }) => {
      const events = reply(turn)
      const event = events[index]
      if (event === undefined) return $.model
      const run = Run.apply($.model.run, event)
      const said = Run.announcement({ before: $.model.run, after: run })
      const next = { ...$.model, run, ...(said === undefined ? {} : { announced: said }) }
      return index + 1 < events.length ? $.set(next).run(Next.make({ turn, index: index + 1 })) : next
    },
    Scrolled: ($, { atEnd }) => ({ ...$.model, atEnd }),
    Jumped: ($) =>
      $.set({ ...$.model, jump: $.model.jump + 1 })
        .run(HtmlCommand.Focus.make({ ref: messageListRef("chat") }).pipe(Command.asNoop))
  },
  view: (h, model) => {
    const items = model.run.items
    const status = model.run.status
    return h.div.class("mx-auto flex h-dvh max-w-2xl flex-col gap-3 p-4 font-sans").children(
      h.header.class("flex items-center justify-between").children(
        h.h1.class("text-lg font-semibold").children("Fibre UI dev page"),
        status === "idle" ? "" : AgentStatus(h, { state: status === "working" ? "working" : status === "waiting" ? "waiting" : status === "done" ? "done" : "failed" })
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
            ? h.div
              .class(item.role === "user"
                ? "ml-auto w-fit max-w-[80%] rounded-lg bg-brand-wash px-3 py-2"
                : "max-w-[90%] leading-relaxed")
              .children(item.text)
            : item._tag === "ToolCall"
            ? h.div.class("flex items-center gap-2 text-xs text-muted-foreground").children(
              AgentStatus(h, {
                state: item.state === "done" ? "done" : item.state === "failed" ? "failed" : item.state === "waiting" ? "waiting" : "working",
                variant: "plain",
                label: `${item.name}`
              }),
              item.state === "done" ? h.span.children(String(item.result)) : ""
            )
            : h.p.class("text-xs text-muted-foreground italic").children(item.text)
        }
      }),
      h.form.class("flex gap-2").on("submit", Msg.Sent(), { preventDefault: true }).children(
        h.input
          .class("h-9 flex-1 rounded-md border border-input bg-background px-3 text-sm")
          .attrs({ "aria-label": "Message", placeholder: "Ask something" })
          .value(model.draft)
          .on("input", ({ value }) => Msg.Typed({ value })),
        h.button.class(buttonVariants()).attr("type", "submit").children("Send")
      ),
      CodeBlock(h, { key: "install", code: "bunx shadcn@latest add @fibre/message-list", title: "Terminal" }),
      ChatAnnouncer(h, { text: model.announced })
    )
  }
})

Effect.runFork(Layer.launch(BrowserHost.mount(Chat, {}, document.getElementById("app")!)))
