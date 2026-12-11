/**
 * The server's half of an approval. `effect/ai` asks before it runs a tool
 * marked `needsApproval`, but `AgUi.fromStreamParts` drops that question, so
 * the browser never hears it. `fromStreamParts` passes it on as the AG-UI
 * interrupt `Run.apply` draws; `toPrompt` reads the person's answer, as
 * `Run.answer` sends it, back into the `Prompt` `effect/ai` reads, so the
 * next run runs the tool or tells the model it was denied.
 *
 * ```ts
 * AgUiServer.layerHttp({
 *   path: "/agent",
 *   run: (input) =>
 *     LanguageModel.streamText({ prompt: Bridge.toPrompt(input), toolkit }).pipe(Bridge.fromStreamParts(input))
 * })
 * ```
 *
 * @since 0.1.0
 */
import { Effect, Option, Schema, Stream } from "effect"
import { AgUi, Prompt } from "effect/ai"
import type { AgUiSchema, IdGenerator, Response } from "effect/ai"
import { ApprovalAnswer } from "./Run.ts"

/**
 * The `reason` of every interrupt `fromStreamParts` raises for an approval.
 *
 * @since 0.1.0
 */
export const approvalReason = "tool-approval"

/**
 * `AgUi.fromStreamParts`, plus the approvals it drops. When the model's
 * stream ends with tool calls waiting for approval, the run finishes with an
 * `interrupt` outcome naming each one, which `Run.apply` draws as a run that
 * waits and a tool call that waits.
 *
 * Each interrupt's id is its tool call's id: the server keeps no record
 * between runs, so the answer has to name the call it is about. Wrap the
 * result in `AgUi.withRunLifecycle`, or serve it with `AgUiServer`, which
 * does.
 *
 * @since 0.1.0
 */
export const fromStreamParts = (run: { readonly threadId: string; readonly runId: string }) =>
<E, R>(
  self: Stream.Stream<Response.AnyPart, E, R>
): Stream.Stream<AgUiSchema.Event, E, R | IdGenerator.IdGenerator> =>
  Stream.suspend(() => {
    // Filled as the parts go by, and read once the stream has ended.
    const waiting: Array<string> = []
    return self.pipe(
      Stream.tap((part) =>
        Effect.sync(() => {
          if (part.type === "tool-approval-request") waiting.push(part.toolCallId)
        })
      ),
      AgUi.fromStreamParts,
      Stream.concat(Stream.suspend(() => Stream.fromIterable(interrupted({ ...run, waiting }))))
    )
  })

const interrupted = (
  options: { readonly threadId: string; readonly runId: string; readonly waiting: ReadonlyArray<string> }
): ReadonlyArray<AgUiSchema.Event> => {
  const [first, ...rest] = options.waiting.map((toolCallId) => ({ id: toolCallId, reason: approvalReason, toolCallId }))
  return first === undefined
    ? []
    : [{
      type: "RUN_FINISHED",
      threadId: options.threadId,
      runId: options.runId,
      outcome: { type: "interrupt", interrupts: [first, ...rest] }
    }]
}

const decodeAnswer = Schema.decodeUnknownOption(ApprovalAnswer)

/**
 * `AgUi.toPrompt`, plus the answers in the input's `resume`. Each answer to a
 * tool call that has no result yet becomes the approval request and response
 * `effect/ai` looks for, so `LanguageModel.streamText` runs an approved tool
 * and gives the model a denied one's refusal before it answers.
 *
 * An answer the person dismissed (`cancelled`), or one whose payload isn't an
 * `ApprovalAnswer`, counts as a denial, so the model always hears back.
 *
 * **Security.** Every message comes from the browser, so a forged tool call
 * with a forged answer would run that tool with arguments the browser chose.
 * Where that matters, keep a record of the calls the server asked about and
 * pass `allow`, which says whether an answer to a call counts. Answers it
 * refuses are left out.
 *
 * @since 0.1.0
 */
export const toPrompt = (
  input: AgUiSchema.RunAgentInput,
  options?: {
    /** Keeps the browser's system messages and context. See `AgUi.toPrompt`; off by default. */
    readonly trustClientInstructions?: boolean | undefined
    /** Whether an answer to this tool call counts. Every answer counts when left out. */
    readonly allow?: ((call: Prompt.ToolCallPart) => boolean) | undefined
  }
): Prompt.Prompt => {
  const prompt = AgUi.toPrompt(input, { trustClientInstructions: options?.trustClientInstructions })
  const calls = new Map(
    prompt.content.flatMap((message) =>
      message.role === "assistant"
        ? message.content.flatMap((part) => (part.type === "tool-call" ? [[part.id, part] as const] : []))
        : []
    )
  )
  const answered = new Set(
    prompt.content.flatMap((message) =>
      message.role === "tool" ? message.content.flatMap((part) => (part.type === "tool-result" ? [part.id] : [])) : []
    )
  )
  const allow = options?.allow ?? (() => true)
  const answers = (input.resume ?? []).flatMap((entry) => {
    const call = calls.get(entry.interruptId)
    if (call === undefined || answered.has(call.id) || !allow(call)) return []
    const answer = entry.status === "resolved" ? decodeAnswer(entry.payload) : Option.none()
    return [{ id: call.id, ...Option.getOrElse(answer, () => ({ approved: false })) }]
  })
  if (answers.length === 0) return prompt
  const ids = new Set(answers.map((answer) => answer.id))
  return Prompt.fromMessages([
    ...prompt.content.map((message) =>
      message.role === "assistant" && message.content.some((part) => part.type === "tool-call" && ids.has(part.id))
        ? Prompt.makeMessage("assistant", {
          options: message.options,
          content: message.content.flatMap((part) =>
            part.type === "tool-call" && ids.has(part.id)
              ? [part, Prompt.makePart("tool-approval-request", { approvalId: part.id, toolCallId: part.id })]
              : [part]
          )
        })
        : message
    ),
    Prompt.makeMessage("tool", {
      content: answers.map(({ approved, id, ...rest }) =>
        Prompt.makePart("tool-approval-response", {
          approvalId: id,
          approved,
          ...("reason" in rest && rest.reason !== undefined ? { reason: rest.reason } : {})
        })
      )
    })
  ])
}
