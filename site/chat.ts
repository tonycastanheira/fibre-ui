// The live chat on the home page, against a mock agent that needs no API
// key. The agent replays AG-UI events, a word at a time, through `Run`: it
// thinks, searches, answers in Markdown with sources, then asks before it
// sends an email. One prompt makes it fail, to show the error notice.
import { Effect, Schema } from "effect"
import type { AgUiSchema } from "effect/ai"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Run } from "fibre-ui"
import { ActivityLog, activityOf } from "#ui/activity-log"
import { AgentStatus } from "#ui/agent-status"
import { ApprovalRequest } from "#ui/approval-request"
import { Attachment as AttachmentSchema, Attachments, attachmentOf } from "#ui/attachments"
import { ChatAnnouncer } from "#ui/chat-announcer"
import { ChatComposer, chatComposerRef } from "#ui/chat-composer"
import { ChatMessage } from "#ui/chat-message"
import { Markdown } from "#ui/markdown"
import { type Feedback, MessageActions } from "#ui/message-actions"
import { MessageList, messageListRef } from "#ui/message-list"
import { Plan, type Task } from "#ui/plan"
import { Reasoning } from "#ui/reasoning"
import { noticeOf, RunNotice } from "#ui/run-notice"
import { Shimmer } from "#ui/shimmer"
import { type Source, Sources } from "#ui/sources"
import { Suggestions } from "#ui/suggestions"
import { ToolCall } from "#ui/tool-call"

type Event = AgUiSchema.Event

const reply = `Here's what the scrolling docs say [1]:

- **It follows the end** while a reply streams in [2].
- Scroll up and it *stops following*, so you can read in peace.
- A **Jump to latest** button brings you back [3].

\`\`\`ts
MessageList(h, { key: "chat", label: "Conversation", atEnd, jump, item })
\`\`\`

| Prop | What it does |
| - | - |
| \`atEnd\` | Whether the reader is at the bottom |
| \`jump\` | Bump it to take them there |

I'll email this to the team next.`

const sources: ReadonlyArray<Source> = [
  { id: "virtual-list", title: "VirtualList: lists of any length", url: "https://effect.website", site: "Effect UI docs", snippet: "Renders only the rows in view, and keeps a row's place as rows above it change size." },
  { id: "message-list", title: "message-list", url: "https://github.com/tonycastanheira/fibre-ui", site: "Fibre UI", snippet: "Follows the end of the conversation while a reply streams, until the reader scrolls up." },
  { id: "aria", title: "The log role", url: "https://www.w3.org/TR/wai-aria-1.2/#log", site: "WAI-ARIA 1.2", snippet: "A live region where new information is added in meaningful order." }
]

const starters = [
  { value: "Summarise the scrolling docs and email the team" },
  { value: "Show me an error" }
]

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
    ...say(id, reply),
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

// A run that breaks partway through its reply.
const fail = (turn: number): ReadonlyArray<Event> => {
  const id = `a${turn}`
  return [
    { type: "RUN_STARTED", threadId: "dev", runId: id },
    ...say(id, "Let me look that up. The first thing to"),
    { type: "RUN_ERROR", message: "The model is busy right now. Try again in a moment." }
  ]
}

const scriptFor = (text: string, turn: number) => (/fail|error/i.test(text) ? fail(turn) : ask(turn))

// The plan, read off what the run has done so far.
const planOf = (run: Run.Run): ReadonlyArray<Task> => {
  const calls = run.items.filter((item): item is Run.ToolCall => item._tag === "ToolCall")
  const search = calls.find((call) => call.name === "search_docs")
  const email = calls.find((call) => call.name === "send_email")
  const answer = run.items.find((item): item is Run.Message => item._tag === "Message" && item.role === "assistant")
  const thought = run.items.some((item) => item._tag === "Reasoning" && !item.streaming)
  const state = (done: boolean, started: boolean): Task["state"] =>
    done ? "done" : started && run.status === "working" ? "working" : run.status === "failed" && started ? "failed" : "pending"
  return [
    { id: "read", label: "Read the request", state: state(thought, true) },
    { id: "search", label: "Search the docs", state: state(search?.state === "done", thought), ...(search?.state === "done" ? { detail: "3 pages found" } : {}) },
    { id: "write", label: "Write the summary", state: state(answer !== undefined && !answer.streaming, search !== undefined) },
    {
      id: "email",
      label: "Email the team",
      state: email?.state === "denied" ? "skipped" : email?.state === "done" ? "done" : email?.state === "running" ? "working" : "pending",
      ...(email?.state === "waiting" ? { detail: "Waiting for your approval" } : {})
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
  Jumped: {},
  Picked: { value: Schema.String },
  Retried: {},
  Rated: { id: Schema.String, feedback: Schema.optionalKey(Schema.Literals(["good", "bad"])) },
  Attached: { files: Schema.Array(Schema.instanceOf(File)) },
  Uploaded: { id: Schema.String, progress: Schema.Number },
  Removed: { id: Schema.String }
})

// Pretends to upload a file: a tenth more every 120ms.
const Upload = Command.make("site/Upload", { args: { id: Schema.String, progress: Schema.Number } }, ({ id, progress }) =>
  Effect.sleep("120 millis").pipe(Effect.as(Msg.Uploaded({ id, progress: Math.min(1, progress + 0.1) }))))

// Waits a little, then hands the next event to `update`.
const Next = Command.make("site/Next", { args: { epoch: Schema.Number, index: Schema.Number } }, ({ epoch, index }) =>
  // A real model takes a moment before its first event.
  Effect.sleep(index === 0 ? "1200 millis" : "25 millis").pipe(Effect.as(Msg.Streamed({ epoch, index }))))

type Model = typeof ChatModel.Type

const ChatModel = Schema.Struct({
  run: Run.Run,
  draft: Schema.String,
  reason: Schema.String,
  turn: Schema.Number,
  // Each script gets a new epoch, so stopping drops the events still on their way.
  epoch: Schema.Number,
  script: Schema.Array(Schema.Unknown),
  atEnd: Schema.Boolean,
  jump: Schema.Number,
  announced: Schema.optionalKey(Schema.String),
  // The last prompt, to try again with.
  asked: Schema.String,
  feedback: Schema.Record(Schema.String, Schema.Literals(["good", "bad"])),
  attachments: Schema.Array(AttachmentSchema),
  uploads: Schema.Number
})

// Adds the person's message and the agent's script, or nothing while the
// agent works or when there's nothing to send.
const begin = (model: Model, prompt: string): Model | undefined => {
  const text = prompt.trim()
  if (model.run.status === "working" || text === "") return undefined
  const turn = model.turn + 1
  const asked = Run.applyAll([
    { type: "TEXT_MESSAGE_START", messageId: `u${turn}`, role: "user" },
    { type: "TEXT_MESSAGE_CONTENT", messageId: `u${turn}`, delta: text },
    { type: "TEXT_MESSAGE_END", messageId: `u${turn}` }
  ], model.run)
  // Sending takes the reader to the bottom, wherever they were.
  return {
    ...model,
    run: asked,
    draft: "",
    asked: text,
    attachments: [],
    turn,
    epoch: model.epoch + 1,
    script: scriptFor(text, turn),
    jump: model.jump + 1
  }
}

export const Chat = Html.component({
  name: "Chat",
  model: ChatModel,
  message: Msg
}).make({
  init: () => ({
    run: Run.initial,
    draft: "",
    reason: "",
    turn: 0,
    epoch: 0,
    script: [],
    atEnd: true,
    jump: 0,
    asked: "",
    feedback: {},
    attachments: [],
    uploads: 0
  }),
  update: {
    Typed: ($, { value }) => ({ ...$.model, draft: value }),
    Reasoned: ($, { value }) => ({ ...$.model, reason: value }),
    Sent: ($) => {
      const next = begin($.model, $.model.draft)
      return next === undefined ? $.model : $.set(next).run(Next.make({ epoch: next.epoch, index: 0 }))
    },
    // The suggestions go away with the pick, so focus goes to the message field.
    Picked: ($, { value }) => {
      const next = begin($.model, value)
      return next === undefined ? $.model : $.set(next)
        .run(Next.make({ epoch: next.epoch, index: 0 }))
        .run(HtmlCommand.Focus.make({ ref: chatComposerRef() }).pipe(Command.asNoop))
    },
    Retried: ($) => {
      const next = begin($.model, $.model.asked)
      return next === undefined ? $.model : $.set(next).run(Next.make({ epoch: next.epoch, index: 0 }))
    },
    Rated: ($, { feedback, id }) => {
      const { [id]: _, ...rest } = $.model.feedback
      return { ...$.model, feedback: feedback === undefined ? rest : { ...rest, [id]: feedback } }
    },
    Attached: ($, { files }) => {
      const added = files.map((file, index) => attachmentOf(file, `f${$.model.uploads + index}`))
      // A real app sends each File to a Command that uploads it.
      return added.reduce(
        (next, item) => next.run(Upload.make({ id: item.id, progress: 0 })),
        $.set({ ...$.model, attachments: [...$.model.attachments, ...added], uploads: $.model.uploads + files.length })
      )
    },
    Uploaded: ($, { id, progress }) => {
      const item = $.model.attachments.find((attachment) => attachment.id === id)
      if (item === undefined) return $.model
      const done = progress >= 1
      const attachments = $.model.attachments.map((attachment) =>
        attachment.id === id ? { ...attachment, progress, state: done ? "ready" as const : "uploading" as const } : attachment
      )
      return done ? { ...$.model, attachments } : $.set({ ...$.model, attachments }).run(Upload.make({ id, progress }))
    },
    Removed: ($, { id }) => ({ ...$.model, attachments: $.model.attachments.filter((attachment) => attachment.id !== id) }),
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
    const notice = noticeOf(run)
    // Before the first word of the reply, the eye gets a shimmer.
    const last = items.at(-1)
    const waitingForReply = last?._tag === "Message" && last.role === "user" && model.script.length > 0
    const thinking = (run.status === "working" || waitingForReply) &&
      !items.some((item) => item._tag !== "ToolCall" && item.streaming)
    const lastReply = items.findLast((item): item is Run.Message => item._tag === "Message" && item.role === "assistant")
    const message = (item: Run.Message) => {
      const reply = item.role === "assistant"
      // The main answer of a turn cites the docs it searched.
      const cited = reply && /^a\d+$/.test(item.id) && item.text.includes("[1]")
      return h.div.class("grid gap-2").children(
        ChatMessage(h, {
          key: item.id,
          message: item,
          ...(reply ? { content: Markdown(h, { key: `${item.id}-md`, source: item.text, ...(cited ? { sources } : {}) }) } : {}),
          ...(reply
            ? {
              actions: MessageActions(h, {
                key: `${item.id}-actions`,
                text: item.text,
                ...(item.id === lastReply?.id && run.status !== "working" && run.interrupts.length === 0 ? { onRegenerate: Msg.Retried() } : {}),
                ...(model.feedback[item.id] === undefined ? {} : { feedback: model.feedback[item.id] as Feedback }),
                onFeedback: (feedback) => Msg.Rated({ id: item.id, ...(feedback === undefined ? {} : { feedback }) })
              })
            }
            : {})
        }),
        cited && !item.streaming ? Sources(h, { sources }) : ""
      )
    }
    const header = run.status === "idle" || run.status === "cancelled"
      ? ""
      : AgentStatus(h, { state: run.status === "working" ? "working" : run.status === "waiting" ? "waiting" : run.status === "done" ? "done" : "failed" })
    return h.div.class("grid h-[46rem] gap-4 md:grid-cols-[1fr_14rem]").children(
      h.div.class("flex min-h-0 flex-col gap-3").children(
        h.header.class("flex items-center justify-between").children(
          h.h2.class("m-0 text-sm font-semibold").children("Assistant (a mock agent, no API key)"),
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
          class: "min-h-48 flex-1 rounded-lg border bg-card",
          item: (index) => {
            const item = items[index]!
            return item._tag === "Message"
              ? message(item)
              : item._tag === "ToolCall"
              ? ToolCall(h, { call: item })
              : Reasoning(h, { reasoning: item })
          }
        }),
        thinking ? Shimmer(h, { text: "Thinking…", class: "px-1 text-[13px]" }) : "",
        notice === undefined
          ? ""
          : RunNotice(h, { notice, ...(notice.kind === "error" ? { onRetry: Msg.Retried() } : {}) }),
        items.length === 0
          ? Suggestions(h, { label: "Suggested prompts", items: starters, onPick: (value) => Msg.Picked({ value }) })
          : "",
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
          onStop: Msg.Stopped(),
          onFiles: (files) => Msg.Attached({ files }),
          attachments: Attachments(h, { items: model.attachments, onRemove: (id) => Msg.Removed({ id }) })
        })
      ),
      h.aside.class("hidden min-h-0 content-start gap-3 overflow-y-auto pt-9 md:grid").children(
        items.some((item) => item._tag === "ToolCall") ? Plan(h, { title: "Plan", tasks: planOf(run) }) : "",
        h.h2.class("m-0 text-sm font-semibold").children("Activity"),
        ActivityLog(h, { label: "Activity", activities: activityOf(run) })
      ),
      ChatAnnouncer(h, { text: model.announced })
    )
  }
})

