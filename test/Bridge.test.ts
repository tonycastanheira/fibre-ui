import { Effect, Schema, Stream } from "effect"
import { AgUi, AgUiSchema, IdGenerator, LanguageModel, Prompt, Response, Tool, Toolkit } from "effect/ai"
import { Bridge, Run } from "fibre-ui"
import { describe, expect, it } from "vitest"

// A tool that needs the person's approval before it runs.
const Enrol = Tool.make("enrol", {
  parameters: Schema.Struct({ course: Schema.String }),
  success: Schema.String,
  needsApproval: true
})
const Tools = Toolkit.make(Enrol)
const ToolsLayer = Tools.toLayer({ enrol: ({ course }) => Effect.succeed(`Enrolled in ${course}`) })

const usage = { inputTokens: {}, outputTokens: {} }

// A model that asks to enrol, then answers once it has the tool's result.
const model = LanguageModel.make({
  generateText: () => Effect.die("not used"),
  streamText: ({ prompt }) =>
    Stream.fromIterable<Response.StreamPartEncoded>(
      prompt.content.at(-1)?.role === "tool"
        ? [
          { type: "text-start", id: "m2" },
          { type: "text-delta", id: "m2", delta: "All set." },
          { type: "text-end", id: "m2" },
          { type: "finish", reason: "stop", usage }
        ]
        : [
          { type: "tool-call", id: "call-1", name: "enrol", params: { course: "Triage" }, providerExecuted: false },
          { type: "finish", reason: "tool-calls", usage }
        ]
    )
})

// One run on the server, as `AgUiServer` would serve it: effect/ai's model and
// converter, with the bridge in between.
const serve = (input: AgUiSchema.RunAgentInput): Promise<ReadonlyArray<AgUiSchema.Event>> =>
  Effect.runPromise(
    Effect.flatMap(model, (languageModel) =>
      LanguageModel.streamText({ prompt: Bridge.toPrompt(input), toolkit: Tools }).pipe(
        Bridge.fromStreamParts(input),
        AgUi.withRunLifecycle(input),
        Stream.provideService(LanguageModel.LanguageModel, languageModel),
        Stream.provide(ToolsLayer),
        Stream.provideService(IdGenerator.IdGenerator, IdGenerator.defaultIdGenerator),
        Stream.runCollect
      ))
  )

const inputOf = Schema.decodeUnknownSync(AgUiSchema.RunAgentInput)

const asked = Run.applyAll([
  { type: "TEXT_MESSAGE_START", messageId: "u1", role: "user" },
  { type: "TEXT_MESSAGE_CONTENT", messageId: "u1", delta: "Enrol me in Triage" },
  { type: "TEXT_MESSAGE_END", messageId: "u1" }
])

// The first run, which stops to ask.
const firstRun = async () =>
  Run.applyAll(await serve(inputOf({ threadId: "t", runId: "1", messages: Run.toMessages(asked) })), asked)

// The next run, carrying the person's answer.
const answerWith = async (options: { readonly approved: boolean; readonly reason?: string }) => {
  const paused = await firstRun()
  const { resume, run } = Run.answer(paused, { interruptId: paused.interrupts[0]!.id, ...options })
  const events = await serve(inputOf({ threadId: "t", runId: "2", messages: Run.toMessages(run), resume: [resume] }))
  return Run.applyAll(events, run)
}

describe("Bridge", () => {
  it("is needed: effect/ai's own converter drops the approval request", async () => {
    const events = await Effect.runPromise(
      Stream.make(Response.makePart("tool-approval-request", { approvalId: "a", toolCallId: "call-1" })).pipe(
        AgUi.fromStreamParts,
        Stream.provideService(IdGenerator.IdGenerator, IdGenerator.defaultIdGenerator),
        Stream.runCollect
      )
    )
    expect(events.map((event) => event.type)).toEqual(["STEP_STARTED"])
  })

  it("turns an approval request into an interrupt the run waits on", async () => {
    const run = await firstRun()
    expect(run.status).toBe("waiting")
    expect(run.interrupts).toEqual([{ id: "call-1", reason: Bridge.approvalReason, toolCallId: "call-1" }])
    expect(run.items[1]).toEqual({ _tag: "ToolCall", id: "call-1", name: "enrol", args: `{"course":"Triage"}`, state: "waiting" })
  })

  it("runs the tool once approved, and the call ends done", async () => {
    const run = await answerWith({ approved: true })
    expect(run.status).toBe("done")
    expect(run.interrupts).toEqual([])
    expect(run.items[1]).toMatchObject({ id: "call-1", state: "done", result: "Enrolled in Triage" })
    expect(run.items.at(-1)).toMatchObject({ _tag: "Message", text: "All set." })
  })

  it("tells the model it was denied, and the call ends denied", async () => {
    const run = await answerWith({ approved: false, reason: "Not this term" })
    expect(run.status).toBe("done")
    expect(run.items[1]).toMatchObject({ id: "call-1", state: "denied" })
    expect(run.items[1]).toMatchObject({ result: JSON.stringify({ type: "execution-denied", reason: "Not this term" }) })
    // A page that reloads gets the conversation back from a snapshot, and the call still reads as denied.
    const snapshot = Schema.decodeUnknownSync(AgUiSchema.Event)({ type: "MESSAGES_SNAPSHOT", messages: Run.toMessages(run) })
    expect(Run.apply(Run.initial, snapshot).items).toEqual(run.items)
  })

  it("counts a dismissed answer as a denial, and leaves out answers `allow` refuses", async () => {
    const paused = await firstRun()
    const messages = Run.toMessages(paused)
    const approvals = (prompt: Prompt.Prompt) =>
      prompt.content.flatMap((message) =>
        message.role === "tool" ? message.content.filter((part) => part.type === "tool-approval-response") : []
      )
    const dismissed = Run.answer(paused, { interruptId: "call-1", approved: undefined }).resume!
    expect(approvals(Bridge.toPrompt(inputOf({ threadId: "t", runId: "2", messages, resume: [dismissed] }))))
      .toMatchObject([{ approvalId: "call-1", approved: false }])
    const approved = Run.answer(paused, { interruptId: "call-1", approved: true }).resume!
    const input = inputOf({ threadId: "t", runId: "2", messages, resume: [approved] })
    expect(approvals(Bridge.toPrompt(input, { allow: () => false }))).toEqual([])
    expect(Bridge.toPrompt(input, { allow: () => false })).toEqual(AgUi.toPrompt(input))
  })
})
