// The real-model page: a chat that talks to a real model through
// `effect/ai`'s `AgUiServer`, served by `site/agent-server.ts`. The site is
// static, so the page only knows the server's address: `VITE_FIBRE_AGENT_URL`
// at build time, or the script's own address on this machine. The API key
// stays with the server. Without the server the page says how to start it,
// and a message sent fails with the same advice.
import { Cause, Effect, Layer, Schema, Stream } from "effect"
import { AgUiSchema } from "effect/ai"
import { Sse } from "effect/encoding"
import { Command, UiSchema } from "effect/ui"
import { BrowserHost, Html, HtmlCommand } from "effect/ui/html"
import { Run } from "fibre-ui"
import { AgentStatus } from "#ui/agent-status"
import { ApprovalRequest } from "#ui/approval-request"
import { ChatAnnouncer } from "#ui/chat-announcer"
import { ChatComposer, chatComposerRef } from "#ui/chat-composer"
import { ChatMessage } from "#ui/chat-message"
import { CodeBlock } from "#ui/code-block"
import { Markdown } from "#ui/markdown"
import { MessageList, messageListRef } from "#ui/message-list"
import { Reasoning } from "#ui/reasoning"
import { noticeOf, RunNotice } from "#ui/run-notice"
import { ToolCall } from "#ui/tool-call"
import { prose } from "./doc-page.ts"
import { Eyebrow, page, sectionTitle } from "./shell.ts"

const configured: unknown = import.meta.env["VITE_FIBRE_AGENT_URL"]
const agentUrl = typeof configured === "string" && configured !== "" ? configured : "http://localhost:5210/agent"

const start = "OPENAI_API_KEY=sk-… bun site/agent-server.ts"

const unreachable = `Couldn't reach the agent at ${agentUrl}. Start it with: ${start}`

// One run: the input posted, its AG-UI events read back as they arrive. A
// server that can't be reached ends the run with a `RUN_ERROR`, as a server
// that fails does.
const Post = Command.make(
  "site/agent/Post",
  { args: { epoch: Schema.Number, input: AgUiSchema.RunAgentInput }, stream: true },
  ({ epoch, input }) =>
    Stream.unwrap(
      Effect.tryPromise({
        try: () =>
          fetch(agentUrl, {
            method: "POST",
            headers: { "content-type": "application/json", accept: "text/event-stream" },
            body: JSON.stringify(Schema.encodeSync(AgUiSchema.RunAgentInput)(input))
          }),
        catch: () => unreachable
      }).pipe(
        Effect.flatMap((response) =>
          response.ok && response.body !== null
            ? Effect.succeed(response.body)
            : Effect.fail(`The agent answered ${response.status}. See the server's output.`)
        ),
        Effect.map((body) =>
          Stream.fromReadableStream({ evaluate: () => body, onError: () => unreachable }).pipe(
            Stream.decodeText,
            Stream.pipeThroughChannel(Sse.decodeDataSchema(AgUiSchema.Event)),
            Stream.map((event) => event.data)
          )
        )
      )
    ).pipe(
      Stream.catchCause((cause) => {
        const error = Cause.squash(cause)
        return Stream.succeed<AgUiSchema.Event>({ type: "RUN_ERROR", message: typeof error === "string" ? error : unreachable })
      }),
      Stream.map((event) => Msg.Received({ epoch, event }))
    )
)

const Msg = UiSchema.TaggedEnum({
  Typed: { value: Schema.String },
  Sent: {},
  Stopped: {},
  Received: { epoch: Schema.Number, event: AgUiSchema.Event },
  Answered: { approved: Schema.Boolean },
  Scrolled: { atEnd: Schema.Boolean },
  Jumped: {}
})

const Model = Schema.Struct({
  run: Run.Run,
  draft: Schema.String,
  threadId: Schema.String,
  turn: Schema.Number,
  // Each run gets a new epoch, so stopping drops the events still on their way.
  epoch: Schema.Number,
  atEnd: Schema.Boolean,
  jump: Schema.Number,
  announced: Schema.optionalKey(Schema.String)
})

type Model = typeof Model.Type

// The next run's input, and the model waiting for it.
const post = (
  model: Model,
  options: { readonly run: Run.Run; readonly resume?: ReadonlyArray<AgUiSchema.ResumeEntry> }
) => {
  const turn = model.turn + 1
  const epoch = model.epoch + 1
  const input: AgUiSchema.RunAgentInput = {
    threadId: model.threadId,
    runId: `run-${turn}`,
    messages: Run.toMessages(options.run),
    tools: [],
    context: [],
    ...(options.resume === undefined ? {} : { resume: options.resume })
  }
  // The run starts working as it's posted, not when the server first answers,
  // so Stop shows at once, and a server that can't be reached is a change
  // from working to failed: "Failed: …" is said again on every try.
  const run = Run.apply(options.run, { type: "RUN_STARTED", threadId: model.threadId, runId: input.runId })
  const said = Run.announcement({ before: model.run, after: run })
  const { announced: _, ...rest } = model
  return {
    model: { ...rest, run, turn, epoch, draft: "", jump: model.jump + 1, ...(said === undefined ? {} : { announced: said }) },
    command: Post.make({ epoch, input })
  }
}

const Agent = Html.component({ name: "RealAgent", model: Model, message: Msg }).make({
  init: () => ({
    run: Run.initial,
    draft: "",
    threadId: `thread-${Date.now()}`,
    turn: 0,
    epoch: 0,
    atEnd: true,
    jump: 0
  }),
  update: {
    Typed: ($, { value }) => ({ ...$.model, draft: value }),
    Sent: ($) => {
      const text = $.model.draft.trim()
      if (text === "" || $.model.run.status === "working" || $.model.run.status === "waiting") return $.model
      const id = `user-${$.model.turn + 1}`
      const asked = Run.applyAll([
        { type: "TEXT_MESSAGE_START", messageId: id, role: "user" },
        { type: "TEXT_MESSAGE_CONTENT", messageId: id, delta: text },
        { type: "TEXT_MESSAGE_END", messageId: id }
      ], $.model.run)
      const next = post($.model, { run: asked })
      return $.set(next.model).run(next.command)
    },
    Stopped: ($) => {
      const run = Run.apply($.model.run, { type: "RUN_FINISHED", threadId: $.model.threadId, runId: "stop", outcome: { type: "cancelled" } })
      const said = Run.announcement({ before: $.model.run, after: run })
      return { ...$.model, run, epoch: $.model.epoch + 1, ...(said === undefined ? {} : { announced: said }) }
    },
    Received: ($, { epoch, event }) => {
      if (epoch !== $.model.epoch) return $.model
      const run = Run.apply($.model.run, event)
      const said = Run.announcement({ before: $.model.run, after: run })
      return { ...$.model, run, ...(said === undefined ? {} : { announced: said }) }
    },
    // The answer goes to the server as the next run's `resume`.
    Answered: ($, { approved }) => {
      const interrupt = $.model.run.interrupts[0]
      if (interrupt === undefined) return $.model
      const answered = Run.answer($.model.run, { interruptId: interrupt.id, approved })
      const next = post($.model, { run: answered.run, ...(answered.resume === undefined ? {} : { resume: [answered.resume] }) })
      return $.set(next.model)
        .run(next.command)
        .run(HtmlCommand.Focus.make({ ref: chatComposerRef() }).pipe(Command.asNoop))
    },
    Scrolled: ($, { atEnd }) => ({ ...$.model, atEnd }),
    Jumped: ($) =>
      $.set({ ...$.model, jump: $.model.jump + 1 })
        .run(HtmlCommand.Focus.make({ ref: messageListRef("agent") }).pipe(Command.asNoop))
  },
  view: (h, model) => {
    const { run } = model
    const items = run.items
    const interrupt = run.interrupts[0]
    const asking = interrupt === undefined
      ? undefined
      : items.find((item): item is Run.ToolCall => item._tag === "ToolCall" && item.id === interrupt.toolCallId)
    const notice = noticeOf(run)
    return h.div.class("flex h-[36rem] min-h-0 flex-col gap-3").children(
      h.header.class("flex items-center justify-between").children(
        h.h3.class("m-0 text-sm font-semibold").children("Tutor"),
        run.status === "idle" || run.status === "cancelled" ? "" : AgentStatus(h, {
          state: run.status === "working" ? "working" : run.status === "waiting" ? "waiting" : run.status === "done" ? "done" : "failed"
        })
      ),
      MessageList(h, {
        key: "agent",
        label: "Conversation with the tutor",
        keys: items.map((item) => item.id),
        atEnd: model.atEnd,
        jump: model.jump,
        onScrolled: (atEnd) => Msg.Scrolled({ atEnd }),
        onJump: Msg.Jumped(),
        class: "min-h-48 flex-1 rounded-lg border bg-card",
        item: (index) => {
          const item = items[index]!
          return item._tag === "Message"
            ? ChatMessage(h, {
              key: item.id,
              message: item,
              ...(item.role === "assistant" ? { content: Markdown(h, { key: `${item.id}-md`, source: item.text }) } : {})
            })
            : item._tag === "ToolCall"
            ? ToolCall(h, { call: item })
            : Reasoning(h, { reasoning: item })
        }
      }),
      notice === undefined ? "" : RunNotice(h, { notice }),
      interrupt === undefined ? "" : ApprovalRequest(h, {
        interrupt,
        call: asking,
        onApprove: Msg.Answered({ approved: true }),
        onDeny: Msg.Answered({ approved: false })
      }),
      ChatComposer(h, {
        value: model.draft,
        onInput: (value) => Msg.Typed({ value }),
        onSend: Msg.Sent(),
        working: run.status === "working",
        onStop: Msg.Stopped(),
        placeholder: "Ask the tutor, or ask to join a course"
      }),
      ChatAnnouncer(h, { text: model.announced })
    )
  }
})

const steps = [
  "Get an OpenAI API key. Keep it out of the repository: it goes in your shell, not a file.",
  "In the repository, start the agent's server. It reads the key, and the model from `FIBRE_AGENT_MODEL` (`gpt-5-mini` unless set).",
  "Keep the server running, and send the tutor a message below. Ask it to enrol you in a course to see an approval."
] as const

const RealModel = Html.component({ name: "RealModelPage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({}) }).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    page(h, {
      page: "agent",
      content: [
        h.section.class("border-b px-5 py-16 sm:px-10").attr("aria-labelledby", "real").children(
          Eyebrow(h).children("// A real model"),
          h.h1.class(sectionTitle).attr("id", "real").children("Talk to a real model"),
          h.p.class("m-0 mt-4 max-w-2xl text-[15px] text-pretty text-muted-foreground").children(
            ...prose(h, "This chat talks to a model through `effect/ai`'s `AgUiServer`. The server turns the model's answer into AG-UI events with `Bridge.fromStreamParts`, which also passes on its requests for approval; the page folds them into a `Run` with `Run.apply`, and sends your answer back with `Run.answer`.")
          ),
          h.p.class("m-0 mt-4 max-w-2xl text-[15px] text-pretty text-muted-foreground").children(
            ...prose(h, "The site is static, so the model runs behind a small server on your machine. The API key stays with that server: this page never sees it.")
          )
        ),
        h.section.class("border-b px-5 py-12 sm:px-10").attr("aria-labelledby", "run-it").children(
          h.h2.class("m-0 text-lg font-semibold tracking-tight").attr("id", "run-it").children("Start the server"),
          h.ol.class("m-0 mt-4 grid max-w-2xl list-decimal gap-2 pl-5 text-[15px]").children(
            ...steps.map((step) => h.li.key(step).children(...prose(h, step)))
          ),
          h.div.class("mt-6 max-w-2xl").children(CodeBlock(h, { key: "start", code: start, title: "Terminal" })),
          h.p.class("m-0 mt-4 max-w-2xl text-[13px] text-muted-foreground").children(
            ...prose(h, `This page looks for it at \`${agentUrl}\`. Set \`VITE_FIBRE_AGENT_URL\` when you build the site to point it elsewhere.`)
          )
        ),
        h.section.class("px-5 py-12 sm:px-10").attr("aria-labelledby", "chat").children(
          h.h2.class("m-0 text-lg font-semibold tracking-tight").attr("id", "chat").children("The chat"),
          h.div.class("mt-6 rounded-lg border bg-card p-4").children(Agent(h, { key: "agent" }))
        )
      ]
    })
})

Effect.runFork(Layer.launch(BrowserHost.mount(RealModel, {}, document.getElementById("app")!)))
