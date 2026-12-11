import { Effect, Schema, Stream } from "effect"
import { AgUi, AgUiSchema, IdGenerator, Response } from "effect/ai"
import { Run } from "fibre-ui"
import { describe, expect, it } from "vitest"

// A model's response as `effect/ai` streams it, turned into AG-UI events by
// `effect/ai`'s own converter, so the run is fed what a real server sends.
const eventsOf = (parts: ReadonlyArray<Response.AnyPart>): Promise<ReadonlyArray<AgUiSchema.Event>> =>
  Effect.runPromise(
    Stream.fromIterable(parts).pipe(
      AgUi.fromStreamParts,
      AgUi.withRunLifecycle({ threadId: "thread-1", runId: "run-1" }),
      Stream.provideService(IdGenerator.IdGenerator, IdGenerator.defaultIdGenerator),
      Stream.runCollect
    )
  )

const answer = [
  Response.makePart("reasoning-start", { id: "r1" }),
  Response.makePart("reasoning-delta", { id: "r1", delta: "They want the weather. " }),
  Response.makePart("reasoning-delta", { id: "r1", delta: "I'll look it up." }),
  Response.makePart("reasoning-end", { id: "r1" }),
  Response.makePart("tool-params-start", { id: "call-1", name: "weather", providerExecuted: false }),
  Response.makePart("tool-params-delta", { id: "call-1", delta: `{"city":` }),
  Response.makePart("tool-params-delta", { id: "call-1", delta: `"Lisbon"}` }),
  Response.makePart("tool-params-end", { id: "call-1" }),
  Response.makePart("text-start", { id: "m1" }),
  Response.makePart("text-delta", { id: "m1", delta: "It's 21°C " }),
  Response.makePart("text-delta", { id: "m1", delta: "and sunny in Lisbon." }),
  Response.makePart("text-end", { id: "m1" })
]

describe("Run", () => {
  it("starts idle", () => {
    expect(Run.initial).toEqual({ status: "idle", items: [], steps: [], interrupts: [] })
  })

  it("draws a whole response, from effect/ai's own events", async () => {
    const run = Run.applyAll(await eventsOf(answer))
    expect(run.status).toBe("done")
    expect(run.steps).toEqual([])
    expect(run.items).toEqual([
      { _tag: "Reasoning", id: "r1", text: "They want the weather. I'll look it up.", streaming: false },
      { _tag: "ToolCall", id: "call-1", name: "weather", args: `{"city":"Lisbon"}`, state: "running" },
      { _tag: "Message", id: "m1", role: "assistant", text: "It's 21°C and sunny in Lisbon.", streaming: false }
    ])
  })

  it("shows text as it streams, and the step under way", async () => {
    const events = await eventsOf(answer)
    // Up to and including the first piece of the answer's text.
    const upTo = events.findIndex((event) => event.type === "TEXT_MESSAGE_CONTENT") + 1
    const run = Run.applyAll(events.slice(0, upTo))
    expect(run.status).toBe("working")
    expect(run.steps).toEqual(["step-1"])
    expect(run.items.at(-1)).toEqual({ _tag: "Message", id: "m1", role: "assistant", text: "It's 21°C ", streaming: true })
    expect(run.items[1]).toMatchObject({ _tag: "ToolCall", state: "running" })
  })

  it("keeps the tool's arguments incomplete while the model writes them", async () => {
    const events = await eventsOf(answer)
    const upTo = events.findIndex((event) => event.type === "TOOL_CALL_ARGS") + 1
    expect(Run.applyAll(events.slice(0, upTo)).items.at(-1)).toMatchObject({ state: "calling", args: `{"city":` })
  })

  it("marks a tool done with its result, or failed when effect/ai says it failed", async () => {
    const events = await eventsOf([
      Response.makePart("tool-call", { id: "a", name: "weather", params: { city: "Porto" }, providerExecuted: false }),
      Response.makePart("tool-result", {
        id: "a",
        name: "weather",
        result: "18°C",
        encodedResult: "18°C",
        isFailure: false,
        providerExecuted: false,
        preliminary: false
      }),
      Response.makePart("tool-call", { id: "b", name: "weather", params: { city: "Atlantis" }, providerExecuted: false }),
      Response.makePart("tool-result", {
        id: "b",
        name: "weather",
        result: "No such city",
        encodedResult: "No such city",
        isFailure: true,
        providerExecuted: false,
        preliminary: false
      })
    ])
    const [a, b] = Run.applyAll(events).items
    expect(a).toMatchObject({ args: `{"city":"Porto"}`, state: "done", result: "18°C" })
    expect(b).toMatchObject({ state: "failed", result: "No such city" })
  })

  it("waits on an interrupt, marks the tool call it is about, and works again when the run resumes", () => {
    const paused = Run.applyAll([
      { type: "RUN_STARTED", threadId: "t", runId: "1" },
      { type: "TOOL_CALL_START", toolCallId: "pay", toolCallName: "sendInvoice" },
      { type: "TOOL_CALL_ARGS", toolCallId: "pay", delta: `{"amount":120}` },
      { type: "TOOL_CALL_END", toolCallId: "pay" },
      {
        type: "RUN_FINISHED",
        threadId: "t",
        runId: "1",
        outcome: {
          type: "interrupt",
          interrupts: [{ id: "i1", reason: "approval", message: "Send the invoice?", toolCallId: "pay" }]
        }
      }
    ])
    expect(paused.status).toBe("waiting")
    expect(paused.interrupts).toEqual([{ id: "i1", reason: "approval", message: "Send the invoice?", toolCallId: "pay" }])
    expect(paused.items[0]).toMatchObject({ state: "waiting" })

    const resumed = Run.applyAll(
      [
        { type: "RUN_STARTED", threadId: "t", runId: "2" },
        { type: "TOOL_CALL_RESULT", messageId: "x", toolCallId: "pay", content: "Sent" },
        { type: "RUN_FINISHED", threadId: "t", runId: "2" }
      ],
      paused
    )
    expect(resumed.status).toBe("done")
    expect(resumed.interrupts).toEqual([])
    expect(resumed.items[0]).toMatchObject({ state: "done", result: "Sent" })
  })

  it("fails with the error, stops what was streaming, and fails a tool that never answered", () => {
    const run = Run.applyAll([
      { type: "RUN_STARTED", threadId: "t", runId: "1" },
      { type: "TEXT_MESSAGE_START", messageId: "m", role: "assistant" },
      { type: "TEXT_MESSAGE_CONTENT", messageId: "m", delta: "Let me" },
      { type: "TOOL_CALL_START", toolCallId: "c", toolCallName: "search" },
      { type: "RUN_ERROR", message: "The model reported an error.", code: "rate_limit" }
    ])
    expect(run.status).toBe("failed")
    expect(run.error).toEqual({ message: "The model reported an error.", code: "rate_limit" })
    expect(run.items).toMatchObject([{ streaming: false }, { state: "failed" }])
  })

  it("ends as cancelled when the run says so", () => {
    const run = Run.applyAll([
      { type: "RUN_STARTED", threadId: "t", runId: "1" },
      { type: "RUN_FINISHED", threadId: "t", runId: "1", outcome: { type: "cancelled" } }
    ])
    expect(run.status).toBe("cancelled")
  })

  it("takes the chunk shorthand, adding to the last message when a chunk names none", () => {
    const run = Run.applyAll([
      { type: "TEXT_MESSAGE_CHUNK", messageId: "m", role: "assistant", delta: "Hel" },
      { type: "TEXT_MESSAGE_CHUNK", delta: "lo" },
      { type: "TOOL_CALL_CHUNK", toolCallId: "c", toolCallName: "search", delta: "{}" }
    ])
    expect(run.items).toMatchObject([{ _tag: "Message", text: "Hello" }, { _tag: "ToolCall", name: "search", args: "{}" }])
  })

  it("leaves events it doesn't draw from alone", () => {
    expect(Run.apply(Run.initial, { type: "STATE_SNAPSHOT", snapshot: { anything: true } })).toBe(Run.initial)
  })
})

describe("Run.announcement", () => {
  const started = Run.applyAll([
    { type: "RUN_STARTED", threadId: "t", runId: "1" },
    { type: "TEXT_MESSAGE_START", messageId: "m", role: "assistant" },
    { type: "TEXT_MESSAGE_CONTENT", messageId: "m", delta: "It's sunny" }
  ])

  it("says the run is working when it starts", () => {
    expect(Run.announcement({ before: Run.initial, after: started })).toBe("Working.")
  })

  it("says nothing while a reply streams", () => {
    const more = Run.apply(started, { type: "TEXT_MESSAGE_CONTENT", messageId: "m", delta: " in Lisbon." })
    expect(Run.announcement({ before: started, after: more })).toBeUndefined()
  })

  it("says a reply once, when it has finished", () => {
    const ended = Run.applyAll([
      { type: "TEXT_MESSAGE_CONTENT", messageId: "m", delta: " in Lisbon." },
      { type: "TEXT_MESSAGE_END", messageId: "m" }
    ], started)
    expect(Run.announcement({ before: started, after: ended })).toBe("It's sunny in Lisbon.")
    const finished = Run.apply(ended, { type: "RUN_FINISHED", threadId: "t", runId: "1" })
    expect(Run.announcement({ before: ended, after: finished })).toBeUndefined()
  })

  it("says a reply's Markdown as words", () => {
    const ended = Run.applyAll([
      { type: "TEXT_MESSAGE_CONTENT", messageId: "m", delta: " **here** [1].\n\n| Ward | Beds |\n| --- | --- |\n| A | 4 |\n\n```ts\n- See [the rota](https://example.com)." },
      { type: "TEXT_MESSAGE_END", messageId: "m" }
    ], started)
    expect(Run.announcement({ before: started, after: ended })).toBe("It's sunny here . Ward Beds A 4 See the rota.")
  })

  it("says a stopped run stopped, not the half-written reply", () => {
    const stopped = Run.apply(started, { type: "RUN_FINISHED", threadId: "t", runId: "1", outcome: { type: "cancelled" } })
    expect(Run.announcement({ before: started, after: stopped })).toBe("Stopped.")
  })

  it("cuts a long reply", () => {
    const ended = Run.apply(started, { type: "TEXT_MESSAGE_END", messageId: "m" })
    expect(Run.announcement({ before: started, after: ended, maxLength: 5 })).toBe("It's…")
  })

  it("says what the run waits for, or that it failed and why", () => {
    const waiting = Run.apply(started, {
      type: "RUN_FINISHED",
      threadId: "t",
      runId: "1",
      outcome: { type: "interrupt", interrupts: [{ id: "i", reason: "approval", message: "Approve the payment?" }] }
    })
    expect(Run.announcement({ before: started, after: waiting })).toBe("It's sunny Approve the payment?")
    const failed = Run.apply(started, { type: "RUN_ERROR", message: "Rate limited" })
    expect(Run.announcement({ before: started, after: failed, labels: { failed: (why) => `Error: ${why}` } }))
      .toBe("Error: Rate limited")
  })
})

describe("Run.answer", () => {
  const paused = Run.applyAll([
    { type: "RUN_STARTED", threadId: "t", runId: "1" },
    { type: "TOOL_CALL_START", toolCallId: "pay", toolCallName: "sendInvoice" },
    { type: "TOOL_CALL_END", toolCallId: "pay" },
    {
      type: "RUN_FINISHED",
      threadId: "t",
      runId: "1",
      outcome: { type: "interrupt", interrupts: [{ id: "i1", reason: "approval", toolCallId: "pay" }] }
    }
  ])

  it("approves: the tool runs, and the resume entry carries effect/ai's answer", () => {
    const { resume, run } = Run.answer(paused, { interruptId: "i1", approved: true })
    expect(run.interrupts).toEqual([])
    expect(run.items[0]).toMatchObject({ state: "running" })
    expect(resume).toEqual({ interruptId: "i1", status: "resolved", payload: { approved: true } })
  })

  it("denies, with a reason, and keeps the call denied whatever the server answers", () => {
    const { resume, run } = Run.answer(paused, { interruptId: "i1", approved: false, reason: "Wrong amount" })
    expect(resume).toEqual({ interruptId: "i1", status: "resolved", payload: { approved: false, reason: "Wrong amount" } })
    const after = Run.applyAll([
      { type: "RUN_STARTED", threadId: "t", runId: "2" },
      { type: "TOOL_CALL_RESULT", messageId: "x", toolCallId: "pay", content: "Not sent" },
      { type: "RUN_ERROR", message: "later failure" }
    ], run)
    expect(after.items[0]).toMatchObject({ state: "denied", result: "Not sent" })
  })

  it("dismisses without an answer, and ignores an interrupt it doesn't have", () => {
    expect(Run.answer(paused, { interruptId: "i1", approved: undefined }).resume).toEqual({
      interruptId: "i1",
      status: "cancelled"
    })
    expect(Run.answer(paused, { interruptId: "nope", approved: true })).toEqual({ run: paused, resume: undefined })
  })
})

describe("MESSAGES_SNAPSHOT", () => {
  // A snapshot as a server sends it, checked by effect/ai's own schema.
  const snapshotOf = (messages: ReadonlyArray<AgUiSchema.Message>): AgUiSchema.Event =>
    Schema.decodeUnknownSync(AgUiSchema.Event)({ type: "MESSAGES_SNAPSHOT", messages })

  const said = (options: { readonly id: string; readonly role: "user" | "assistant"; readonly text: string }) =>
    [
      { type: "TEXT_MESSAGE_START", messageId: options.id, role: options.role },
      { type: "TEXT_MESSAGE_CONTENT", messageId: options.id, delta: options.text },
      { type: "TEXT_MESSAGE_END", messageId: options.id }
    ] as const

  it("replaces three messages with the snapshot's, in order, and leaves the status alone", async () => {
    const reply = await eventsOf([
      Response.makePart("text-start", { id: "m1" }),
      Response.makePart("text-delta", { id: "m1", delta: "Two wards are short tonight." }),
      Response.makePart("text-end", { id: "m1" })
    ])
    const run = Run.applyAll([...said({ id: "u1", role: "user", text: "Who is short?" }), ...reply, ...said({ id: "u2", role: "user", text: "Thanks" })])
    expect(run.items).toHaveLength(3)
    expect(run.status).toBe("done")

    // What the server holds for the thread: another conversation, as effect/ai's events drew it.
    const saved = Run.applyAll([
      ...said({ id: "s1", role: "user", text: "Start the course" }),
      ...await eventsOf([
        Response.makePart("text-start", { id: "s2" }),
        Response.makePart("text-delta", { id: "s2", delta: "Lesson one is open." }),
        Response.makePart("text-end", { id: "s2" })
      ])
    ])
    const restored = Run.apply(run, snapshotOf(Run.toMessages(saved)))
    expect(restored.status).toBe("done")
    expect(restored.items).toEqual([
      { _tag: "Message", id: "s1", role: "user", text: "Start the course", streaming: false },
      { _tag: "Message", id: "s2", role: "assistant", text: "Lesson one is open.", streaming: false }
    ])
    expect(Run.apply(Run.initial, snapshotOf(Run.toMessages(saved))).status).toBe("idle")
  })

  it("restores reasoning, tool calls and their results, and keeps a failed tool failed", async () => {
    const events = await eventsOf([
      ...answer.slice(0, 8),
      Response.makePart("tool-result", {
        id: "call-1",
        name: "weather",
        result: "21°C",
        encodedResult: "21°C",
        isFailure: false,
        providerExecuted: false,
        preliminary: false
      }),
      Response.makePart("tool-call", { id: "b", name: "weather", params: { city: "Atlantis" }, providerExecuted: false }),
      Response.makePart("tool-result", {
        id: "b",
        name: "weather",
        result: "No such city",
        encodedResult: "No such city",
        isFailure: true,
        providerExecuted: false,
        preliminary: false
      }),
      ...answer.slice(8)
    ])
    const run = Run.applyAll(events)
    expect(Run.apply(Run.initial, snapshotOf(Run.toMessages(run))).items).toEqual(run.items)
  })
})
