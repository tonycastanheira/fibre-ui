/**
 * An agent's run as one value: what it said, what it thought, which tools it
 * called and how they went, and where the run stands. `apply` folds each
 * AG-UI event from `effect/ai` into it, so a component keeps a `Run` in its
 * model and draws from it, and the same events always draw the same thing.
 *
 * A `Run` is a Schema, so it can sit in an Effect UI component's model.
 *
 * @since 0.1.0
 */
import { Schema } from "effect"
import type { AgUiSchema } from "effect/ai"

/**
 * Where the run stands:
 *
 * - `idle`: nothing has started
 * - `working`: started and not finished
 * - `waiting`: finished for now, paused on an interrupt the person must
 *   answer, such as approving a tool call
 * - `done`, `failed`, `cancelled`: over
 *
 * @since 0.1.0
 */
export const Status = Schema.Literals(["idle", "working", "waiting", "done", "failed", "cancelled"])

/**
 * @since 0.1.0
 */
export type Status = typeof Status.Type

/**
 * A message's text, as it streams in. `streaming` is true until its end
 * event.
 *
 * @since 0.1.0
 */
export const Message = Schema.TaggedStruct("Message", {
  id: Schema.String,
  role: Schema.Literals(["developer", "system", "assistant", "user"]),
  text: Schema.String,
  streaming: Schema.Boolean
})

/**
 * @since 0.1.0
 */
export type Message = typeof Message.Type

/**
 * What the model thought before answering, when the provider shares it.
 *
 * @since 0.1.0
 */
export const Reasoning = Schema.TaggedStruct("Reasoning", {
  id: Schema.String,
  text: Schema.String,
  streaming: Schema.Boolean
})

/**
 * @since 0.1.0
 */
export type Reasoning = typeof Reasoning.Type

/**
 * Where a tool call stands:
 *
 * - `calling`: the model is still writing its arguments
 * - `running`: the arguments are complete; the tool hasn't answered
 * - `waiting`: paused for the person, such as for an approval
 * - `done`: the tool answered, in `result`
 * - `failed`: the tool failed, or the run failed before it answered
 * - `denied`: the person said no to it
 *
 * @since 0.1.0
 */
export const ToolCallState = Schema.Literals(["calling", "running", "waiting", "done", "failed", "denied"])

/**
 * @since 0.1.0
 */
export type ToolCallState = typeof ToolCallState.Type

/**
 * A tool call. `args` is the JSON the model wrote, as text: it is incomplete
 * while `state` is `calling`, so parse it only after.
 *
 * @since 0.1.0
 */
export const ToolCall = Schema.TaggedStruct("ToolCall", {
  id: Schema.String,
  name: Schema.String,
  args: Schema.String,
  state: ToolCallState,
  result: Schema.optionalKey(Schema.Unknown)
})

/**
 * @since 0.1.0
 */
export type ToolCall = typeof ToolCall.Type

/**
 * What the run shows, in the order it happened.
 *
 * @since 0.1.0
 */
export const Item = Schema.Union([Message, Reasoning, ToolCall])

/**
 * @since 0.1.0
 */
export type Item = typeof Item.Type

/**
 * Something the run paused on and the person must answer. `toolCallId` names
 * the tool call it is about, if any.
 *
 * @since 0.1.0
 */
export const Interrupt = Schema.Struct({
  id: Schema.String,
  reason: Schema.String,
  message: Schema.optionalKey(Schema.String),
  toolCallId: Schema.optionalKey(Schema.String)
})

/**
 * @since 0.1.0
 */
export type Interrupt = typeof Interrupt.Type

/**
 * A whole run. `steps` are the steps under way now, by name.
 *
 * @since 0.1.0
 */
export const Run = Schema.Struct({
  status: Status,
  items: Schema.Array(Item),
  steps: Schema.Array(Schema.String),
  interrupts: Schema.Array(Interrupt),
  error: Schema.optionalKey(Schema.Struct({ message: Schema.String, code: Schema.optionalKey(Schema.String) }))
})

/**
 * @since 0.1.0
 */
export type Run = typeof Run.Type

/**
 * A run that hasn't started.
 *
 * @since 0.1.0
 */
export const initial: Run = { status: "idle", items: [], steps: [], interrupts: [] }

const update = <A extends Item>(
  run: Run,
  options: { readonly id: string; readonly tag: A["_tag"]; readonly change: (item: A) => A }
): Run => ({
  ...run,
  items: run.items.map((item) =>
    item._tag === options.tag && item.id === options.id ? options.change(item as A) : item
  )
})

const has = (run: Run, { id, tag }: { readonly id: string; readonly tag: Item["_tag"] }) =>
  run.items.some((item) => item._tag === tag && item.id === id)

const add = (run: Run, item: Item): Run => ({ ...run, items: [...run.items, item] })

// The last item of a kind, for a chunk event that names no id.
const lastId = (run: Run, tag: Item["_tag"]) => run.items.findLast((item) => item._tag === tag)?.id

const appendText = (run: Run, { id, delta, tag }: { readonly id: string; readonly delta: string; readonly tag: "Message" | "Reasoning" }) =>
  update<Message | Reasoning>(run, { id, tag, change: (item) => ({ ...item, text: item.text + delta }) })

const endStream = (run: Run, { id, tag }: { readonly id: string; readonly tag: "Message" | "Reasoning" }) =>
  update<Message | Reasoning>(run, { id, tag, change: (item) => ({ ...item, streaming: false }) })

// A result made only of text parts reads as one string; anything else, such
// as an image, is kept as the parts.
const textOf = (content: AgUiSchema.ToolCallResultEvent["content"]): unknown =>
  typeof content === "string"
    ? content
    : content.every((part) => part.type === "text")
    ? content.map((part) => (part.type === "text" ? part.text : "")).join("")
    : content

// `effect/ai`'s `AgUi.fromStreamParts` marks a tool that failed in the result's
// metadata, since AG-UI's result event has no field for it.
const failedResult = (metadata: AgUiSchema.Metadata | undefined): boolean => {
  const own = metadata?.["effect/ai"]
  return typeof own === "object" && own !== null && "isFailure" in own && own.isFailure === true
}

// Over: whatever was still streaming stops, and a tool that never answered failed.
const settle = (run: Run, failedTools: boolean): Run => ({
  ...run,
  steps: [],
  items: run.items.map((item) =>
    item._tag === "ToolCall"
      ? failedTools && item.state !== "done" && item.state !== "denied" ? { ...item, state: "failed" as const } : item
      : item.streaming ? { ...item, streaming: false } : item
  )
})

/**
 * Folds one AG-UI event into the run. Events it doesn't draw from, such as
 * state snapshots and raw events, leave it as it was. A `MESSAGES_SNAPSHOT`
 * replaces what was said with the snapshot's messages, in order, and leaves
 * where the run stands alone: it is how a page that reloads shows the
 * conversation again. A new `RUN_STARTED` after the run is over keeps what
 * was said and starts working again, as a run that resumes after an approval
 * does.
 *
 * @since 0.1.0
 */
export const apply = (run: Run, event: AgUiSchema.Event): Run => {
  switch (event.type) {
    case "RUN_STARTED":
      return { ...run, status: "working", interrupts: [], steps: [] }
    case "RUN_FINISHED": {
      const outcome = event.outcome
      if (outcome?.type === "interrupt") {
        const interrupts = outcome.interrupts.map(({ id, message, reason, toolCallId }) => ({
          id,
          reason,
          ...(message === undefined ? {} : { message }),
          ...(toolCallId === undefined ? {} : { toolCallId })
        }))
        const paused = new Set(interrupts.flatMap((interrupt) => interrupt.toolCallId ?? []))
        const settled = settle(run, false)
        return {
          ...settled,
          status: "waiting",
          interrupts,
          items: settled.items.map((item) =>
            item._tag === "ToolCall" && paused.has(item.id) ? { ...item, state: "waiting" as const } : item
          )
        }
      }
      return { ...settle(run, false), status: outcome?.type === "cancelled" ? "cancelled" : "done", interrupts: [] }
    }
    case "RUN_ERROR":
      return {
        ...settle(run, true),
        status: "failed",
        interrupts: [],
        error: { message: event.message, ...(event.code === undefined ? {} : { code: event.code }) }
      }
    case "STEP_STARTED":
      return run.steps.includes(event.stepName) ? run : { ...run, steps: [...run.steps, event.stepName] }
    case "STEP_FINISHED":
      return { ...run, steps: run.steps.filter((step) => step !== event.stepName) }
    case "TEXT_MESSAGE_START":
      return has(run, { id: event.messageId, tag: "Message" })
        ? run
        : add(run, Message.make({ id: event.messageId, role: event.role ?? "assistant", text: "", streaming: true }))
    case "TEXT_MESSAGE_CONTENT":
      return appendText(run, { id: event.messageId, delta: event.delta, tag: "Message" })
    case "TEXT_MESSAGE_END":
      return endStream(run, { id: event.messageId, tag: "Message" })
    case "TEXT_MESSAGE_CHUNK": {
      const id = event.messageId ?? lastId(run, "Message")
      if (id === undefined) return run
      const started = has(run, { id, tag: "Message" })
        ? run
        : add(run, Message.make({ id, role: event.role ?? "assistant", text: "", streaming: true }))
      return appendText(started, { id, delta: event.delta ?? "", tag: "Message" })
    }
    case "REASONING_MESSAGE_START":
      return has(run, { id: event.messageId, tag: "Reasoning" })
        ? run
        : add(run, Reasoning.make({ id: event.messageId, text: "", streaming: true }))
    case "REASONING_MESSAGE_CONTENT":
      return appendText(run, { id: event.messageId, delta: event.delta, tag: "Reasoning" })
    case "REASONING_MESSAGE_END":
      return endStream(run, { id: event.messageId, tag: "Reasoning" })
    case "REASONING_MESSAGE_CHUNK": {
      const id = event.messageId ?? lastId(run, "Reasoning")
      if (id === undefined) return run
      const started = has(run, { id, tag: "Reasoning" }) ? run : add(run, Reasoning.make({ id, text: "", streaming: true }))
      return appendText(started, { id, delta: event.delta ?? "", tag: "Reasoning" })
    }
    case "TOOL_CALL_START":
      return has(run, { id: event.toolCallId, tag: "ToolCall" })
        ? run
        : add(run, ToolCall.make({ id: event.toolCallId, name: event.toolCallName, args: "", state: "calling" }))
    case "TOOL_CALL_ARGS":
      return update<ToolCall>(run, {
        id: event.toolCallId,
        tag: "ToolCall",
        change: (call) => ({ ...call, args: call.args + event.delta })
      })
    case "TOOL_CALL_END":
      return update<ToolCall>(run, {
        id: event.toolCallId,
        tag: "ToolCall",
        change: (call) => (call.state === "calling" ? { ...call, state: "running" } : call)
      })
    case "TOOL_CALL_CHUNK": {
      const id = event.toolCallId ?? lastId(run, "ToolCall")
      if (id === undefined) return run
      const started = has(run, { id, tag: "ToolCall" })
        ? run
        : add(run, ToolCall.make({ id, name: event.toolCallName ?? "", args: "", state: "calling" }))
      return update<ToolCall>(started, {
        id,
        tag: "ToolCall",
        change: (call) => ({ ...call, args: call.args + (event.delta ?? "") })
      })
    }
    case "TOOL_CALL_RESULT":
      return update<ToolCall>(run, {
        id: event.toolCallId,
        tag: "ToolCall",
        // A tool the person denied stays denied, whatever the server answers for it.
        change: (call) => ({
          ...call,
          state: call.state === "denied" ? "denied" : failedResult(event.metadata) ? "failed" : "done",
          result: textOf(event.content)
        })
      })
    case "MESSAGES_SNAPSHOT":
      return { ...run, items: itemsOf({ messages: event.messages, run }) }
    default:
      return run
  }
}

// `effect/ai` answers a denied tool call with this result.
const deniedResult = (content: AgUiSchema.ToolMessage["content"]): boolean => {
  if (typeof content !== "string") return false
  try {
    const parsed: unknown = JSON.parse(content)
    return typeof parsed === "object" && parsed !== null && "type" in parsed && parsed.type === "execution-denied"
  } catch {
    return false
  }
}

// A snapshot's messages as items, in order. A tool message becomes its call's
// result; a call with none keeps the state the run already gave it.
const itemsOf = (
  { messages, run }: { readonly messages: ReadonlyArray<AgUiSchema.Message>; readonly run: Run }
): ReadonlyArray<Item> => {
  const results = new Map(messages.flatMap((message) => (message.role === "tool" ? [[message.toolCallId, message] as const] : [])))
  const before = new Map(run.items.flatMap((item) => (item._tag === "ToolCall" ? [[item.id, item.state] as const] : [])))
  const callOf = (call: AgUiSchema.ToolCall): ToolCall => {
    const result = results.get(call.id)
    const state: ToolCallState = result === undefined
      ? before.get(call.id) ?? (run.interrupts.some((each) => each.toolCallId === call.id) ? "waiting" : "running")
      : before.get(call.id) === "denied" || deniedResult(result.content)
      ? "denied"
      : result.error !== undefined || failedResult(result.metadata)
      ? "failed"
      : "done"
    return ToolCall.make({
      id: call.id,
      name: call.function.name,
      args: call.function.arguments,
      state,
      ...(result === undefined ? {} : { result: result.error ?? textOf(result.content) })
    })
  }
  return messages.flatMap((message): ReadonlyArray<Item> => {
    switch (message.role) {
      case "user":
        return [Message.make({
          id: message.id,
          role: "user",
          text: typeof message.content === "string"
            ? message.content
            : message.content.flatMap((part) => (part.type === "text" ? [part.text] : [])).join(""),
          streaming: false
        })]
      case "system":
      case "developer":
        return [Message.make({ id: message.id, role: message.role, text: message.content, streaming: false })]
      case "assistant":
        return [
          ...(message.content === undefined || message.content === ""
            ? []
            : [Message.make({ id: message.id, role: "assistant", text: message.content, streaming: false })]),
          ...(message.toolCalls ?? []).map(callOf)
        ]
      case "reasoning":
        return [Reasoning.make({ id: message.id, text: message.content, streaming: false })]
      default:
        return []
    }
  })
}

/**
 * The run's conversation as AG-UI messages, to send as the next run's
 * `messages`: `AgUi.toPrompt` reads them back into a `Prompt` on the server.
 * A tool call joins the assistant message before it, and its result, if it
 * has one, follows as a tool message. `apply` reads the same shape from a
 * `MESSAGES_SNAPSHOT`.
 *
 * @since 0.1.0
 */
export const toMessages = (run: Run): ReadonlyArray<AgUiSchema.Message> =>
  run.items.reduce<ReadonlyArray<AgUiSchema.Message>>((messages, item) => {
    switch (item._tag) {
      case "Message":
        return [...messages, { id: item.id, role: item.role, content: item.text }]
      case "Reasoning":
        return [...messages, { id: item.id, role: "reasoning", content: item.text }]
      case "ToolCall": {
        const call: AgUiSchema.ToolCall = { id: item.id, type: "function", function: { name: item.name, arguments: item.args } }
        // The assistant message the call belongs to: the last one, with only
        // other calls' results after it.
        const at = messages.findLastIndex((message) => message.role !== "tool")
        const owner = messages[at]
        const withCall = owner?.role === "assistant"
          ? messages.map((message, index) =>
            index === at && message.role === "assistant" ? { ...message, toolCalls: [...(message.toolCalls ?? []), call] } : message
          )
          : [...messages, { id: item.id, role: "assistant" as const, toolCalls: [call] }]
        return item.result === undefined ? withCall : [...withCall, {
          id: `${item.id}-result`,
          role: "tool",
          toolCallId: item.id,
          content: typeof item.result === "string" ? item.result : JSON.stringify(item.result) ?? "",
          // The mark `AgUi.toPrompt` reads as a failed result.
          ...(item.state === "failed" ? { metadata: { "effect/ai": { isFailure: true } } } : {})
        }]
      }
    }
  }, [])

/**
 * Folds a list of events into a run, from `initial` unless given one.
 *
 * @since 0.1.0
 */
export const applyAll = (events: Iterable<AgUiSchema.Event>, from: Run = initial): Run =>
  [...events].reduce(apply, from)

/**
 * The words that announce what changed between two runs, for a screen
 * reader, or `undefined` when nothing worth saying did. It says a reply once
 * it has finished streaming, never word by word, and says when the run starts
 * working, waits for the person, fails or is stopped. A reply a failure or a
 * stop cut off is not said: only that the run failed or stopped. Show it in a
 * polite live region, such as `ChatAnnouncer`.
 *
 * Pass `labels` to translate the words; a reply longer than `maxLength`
 * characters (300 by default) is cut, since the list holds all of it.
 *
 * @since 0.1.0
 */
export const announcement = (options: {
  readonly before: Run
  readonly after: Run
  readonly maxLength?: number | undefined
  readonly labels?: Partial<AnnouncementLabels> | undefined
}): string | undefined => {
  const labels = { ...defaultAnnouncementLabels, ...options.labels }
  const maxLength = options.maxLength ?? 300
  const { after, before } = options
  const wasStreaming = new Set(
    before.items.flatMap((item) => (item._tag === "Message" && item.streaming ? [item.id] : []))
  )
  const known = new Set(before.items.flatMap((item) => (item._tag === "Message" ? [item.id] : [])))
  // A run that stops or fails cuts its reply off: say that, not the half-written text.
  const cutOff = after.status !== before.status && (after.status === "cancelled" || after.status === "failed")
  const finished = cutOff ? [] : after.items.flatMap((item) =>
    item._tag === "Message" && item.role === "assistant" && !item.streaming &&
      (wasStreaming.has(item.id) || !known.has(item.id)) && item.text.trim() !== ""
      ? [item.text.trim()]
      : []
  )
  const replies = finished.map(spoken).map((text) => text.length > maxLength ? text.slice(0, maxLength).trimEnd() + "…" : text)
  const status = before.status === after.status
    ? undefined
    : after.status === "working"
    ? labels.working
    : after.status === "waiting"
    ? after.interrupts[0]?.message ?? labels.waiting
    : after.status === "failed"
    ? labels.failed(after.error?.message)
    : after.status === "cancelled"
    ? labels.cancelled
    : undefined
  const parts = [...replies, ...(status === undefined ? [] : [status])]
  return parts.length === 0 ? undefined : parts.join(" ")
}

// A reply's Markdown read as words: marks, citation numbers, fences and table
// rules dropped, a link read as its text.
const spoken = (text: string): string =>
  text
    .split("\n")
    .filter((line) => !/^\s*(```|~~~)/.test(line) && !/^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(line))
    .map((line) => line.replace(/^\s*(#{1,6}|>|[-*+]|\d+\.)\s+/, "").replace(/\|/g, " "))
    .join(" ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[\d+\]/g, "")
    .replace(/[*_`~]+/g, "")
    .replace(/\s+/g, " ")
    .trim()

/**
 * The words `announcement` uses.
 *
 * @since 0.1.0
 */
export type AnnouncementLabels = {
  readonly working: string
  readonly waiting: string
  readonly cancelled: string
  readonly failed: (message: string | undefined) => string
}

const defaultAnnouncementLabels: AnnouncementLabels = {
  working: "Working.",
  waiting: "Waiting for you.",
  cancelled: "Stopped.",
  failed: (message) => (message === undefined ? "Failed." : `Failed: ${message}`)
}

/**
 * The answer to an approval, as `effect/ai`'s own `tool-approval-response`
 * holds it, so a server can pass it on: `approved`, and the person's `reason`
 * if they gave one.
 *
 * @since 0.1.0
 */
export const ApprovalAnswer = Schema.Struct({
  approved: Schema.Boolean,
  reason: Schema.optionalKey(Schema.String)
})

/**
 * @since 0.1.0
 */
export type ApprovalAnswer = typeof ApprovalAnswer.Type

/**
 * Answers one of the run's interrupts. It gives back the run, with the
 * interrupt gone and its tool call `running` if approved or `denied` if not,
 * and the `resume` entry to send in the next run's `RunAgentInput`, which
 * continues from it.
 *
 * `approved: undefined` dismisses the interrupt without an answer: AG-UI's
 * `cancelled`. An `interruptId` the run doesn't have changes nothing.
 *
 * @since 0.1.0
 */
export const answer = (
  run: Run,
  options: { readonly interruptId: string; readonly approved: boolean | undefined; readonly reason?: string | undefined }
): { readonly run: Run; readonly resume: AgUiSchema.ResumeEntry | undefined } => {
  const interrupt = run.interrupts.find((each) => each.id === options.interruptId)
  if (interrupt === undefined) return { run, resume: undefined }
  const state = options.approved === undefined ? undefined : options.approved ? "running" as const : "denied" as const
  const next: Run = {
    ...run,
    interrupts: run.interrupts.filter((each) => each !== interrupt),
    items: state === undefined || interrupt.toolCallId === undefined
      ? run.items
      : run.items.map((item) =>
        item._tag === "ToolCall" && item.id === interrupt.toolCallId ? { ...item, state } : item
      )
  }
  const payload: ApprovalAnswer | undefined = options.approved === undefined
    ? undefined
    : { approved: options.approved, ...(options.reason === undefined ? {} : { reason: options.reason }) }
  return {
    run: next,
    resume: payload === undefined
      ? { interruptId: interrupt.id, status: "cancelled" }
      : { interruptId: interrupt.id, status: "resolved", payload }
  }
}
