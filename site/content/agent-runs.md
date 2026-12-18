---
description: Hold an agent's run as one Schema value, fold AG-UI events into it, and show where it stands.
---

# Agent runs

An agent's run is a lot of moving parts: a reply that streams in a word at a time, reasoning, tool calls whose arguments arrive in pieces, a step under way, and a run that may stop to ask you something. `Run`, in the `fibre-ui` package, holds all of it as one value. You keep that value in a component's model, and the agent components draw from it.

## What a run holds

A `Run` is a Schema, so it sits in an Effect UI model like any other field:

| Field | What it holds |
| --- | --- |
| `status` | `idle`, `working`, `waiting`, `done`, `failed` or `cancelled` |
| `items` | What the run shows, in the order it happened: each `Message`, `Reasoning` and `ToolCall` |
| `steps` | The names of the steps under way now |
| `interrupts` | What the run paused on and you must answer, such as an approval |
| `error` | The message, and a code if there is one, when the run failed |

A `Message` has a `role`, its `text` so far and `streaming`, true until its end event. A `ToolCall` has its `name`, its `args` as the JSON text the model wrote, a `state` and, once the tool answers, a `result`. The tool call's state is one of `calling` (the model is still writing the arguments), `running`, `waiting` (paused for you), `done`, `failed` or `denied`.

`args` is incomplete while the state is `calling`, so parse it only after.

## Folding events into it

`Run.apply(run, event)` takes one AG-UI event from `effect/ai` and gives back the next run. `Run.initial` is a run that hasn't started, and `Run.applyAll(events, from)` folds a list. The same events always give the same run, so you can test a view by feeding it events.

```ts
import { Run } from "fibre-ui"

const next = Run.apply(Run.initial, { type: "RUN_STARTED", threadId: "t1", runId: "r1" })
next.status // "working"
```

It reads the text, reasoning, tool call, step and run lifecycle events. Events it doesn't draw from, such as state snapshots, leave the run as it was. A `MESSAGES_SNAPSHOT` replaces what was said with the snapshot's messages, which is how a page that reloads shows the conversation again. A `RUN_ERROR` marks the run `failed`, stops whatever was streaming, and fails any tool call that never answered.

## Keeping a run in a model

Put the run in the model with the things the page needs around it. The epoch is a number each run gets, so stopping can drop the events still on their way:

```ts
import { Schema } from "effect"
import { AgUiSchema } from "effect/ai"
import { UiSchema } from "effect/ui"
import { Run } from "fibre-ui"

const Msg = UiSchema.TaggedEnum({
  Received: { epoch: Schema.Number, event: AgUiSchema.Event },
  Stopped: {}
  // …
})

const Model = Schema.Struct({
  run: Run.Run,
  threadId: Schema.String,
  epoch: Schema.Number,
  announced: Schema.optionalKey(Schema.String)
})
```

Each event that arrives goes through `Run.apply`. `Run.announcement` compares the run before and after, and gives the words a screen reader should hear, or `undefined`. It says a reply once it has finished, never word by word, and says when the run waits, fails or stops:

```ts
Received: ($, { epoch, event }) => {
  if (epoch !== $.model.epoch) return $.model
  const run = Run.apply($.model.run, event)
  const said = Run.announcement({ before: $.model.run, after: run })
  return { ...$.model, run, ...(said === undefined ? {} : { announced: said }) }
}
```

Stopping is an event you apply yourself: a cancelled finish, and a new epoch, so late events are ignored.

```ts
Stopped: ($) => {
  const run = Run.apply($.model.run, {
    type: "RUN_FINISHED",
    threadId: $.model.threadId,
    runId: "stop",
    outcome: { type: "cancelled" }
  })
  return { ...$.model, run, epoch: $.model.epoch + 1 }
}
```

## Reading the event stream

The site's [live agent](../agent.html) posts each run to an `effect/ai` server and reads its answer as server-sent events. The request body is an `AgUiSchema.RunAgentInput`, and `Run.toMessages` writes the conversation so far as its `messages`. The answer is decoded with `Sse.decodeDataSchema` from `effect/encoding`, inside a streaming Command:

```ts
import { Effect, Schema, Stream } from "effect"
import { AgUiSchema } from "effect/ai"
import { Sse } from "effect/encoding"
import { Command } from "effect/ui"

const Post = Command.make(
  "app/Post",
  { args: { epoch: Schema.Number, input: AgUiSchema.RunAgentInput }, stream: true },
  ({ epoch, input }) =>
    Stream.unwrap(
      Effect.tryPromise({
        try: () =>
          fetch("/agent", {
            method: "POST",
            headers: { "content-type": "application/json", accept: "text/event-stream" },
            body: JSON.stringify(Schema.encodeSync(AgUiSchema.RunAgentInput)(input))
          }),
        catch: () => "Couldn't reach the agent."
      }).pipe(
        // … fail unless `response.ok`, then:
        Effect.map((response) =>
          Stream.fromReadableStream({ evaluate: () => response.body!, onError: () => "The stream broke." }).pipe(
            Stream.decodeText,
            Stream.pipeThroughChannel(Sse.decodeDataSchema(AgUiSchema.Event)),
            Stream.map((event) => event.data)
          )
        )
      )
    ).pipe(
      // A server that can't be reached ends the run as a failed one.
      Stream.catchCause(() => Stream.succeed<AgUiSchema.Event>({ type: "RUN_ERROR", message: "Couldn't reach the agent." })),
      Stream.map((event) => Msg.Received({ epoch, event }))
    )
)
```

To send a message, add it to the run as three text events, then post. The site also applies `RUN_STARTED` as it posts, so the stop button shows at once rather than when the server first answers:

```ts
const asked = Run.applyAll([
  { type: "TEXT_MESSAGE_START", messageId: id, role: "user" },
  { type: "TEXT_MESSAGE_CONTENT", messageId: id, delta: text },
  { type: "TEXT_MESSAGE_END", messageId: id }
], model.run)

const input: AgUiSchema.RunAgentInput = {
  threadId: model.threadId,
  runId: `run-${turn}`,
  messages: Run.toMessages(asked),
  tools: [],
  context: []
}
```

## Approvals

A tool made with `needsApproval: true` in `effect/ai` asks before it runs. `AgUi.fromStreamParts` drops that question, so the browser would never hear it. `Bridge`, also in `fibre-ui`, is the server's half that passes it on:

- `Bridge.fromStreamParts(input)` is `AgUi.fromStreamParts` plus the approvals. When the model's stream ends with tool calls waiting, the run finishes with an `interrupt` outcome, one interrupt per call, each with the reason `Bridge.approvalReason` (`"tool-approval"`).
- `Bridge.toPrompt(input)` is `AgUi.toPrompt` plus the answers in the input's `resume`, so the next run runs an approved tool and tells the model about a denied one.

The site's server, `site/agent-server.ts`, serves it with `AgUiServer.layerHttp`:

```ts
import { Effect, Stream } from "effect"
import { AgUiServer, Chat, IdGenerator } from "effect/ai"
import { Bridge } from "fibre-ui"

// `Tools`: a `Toolkit` with a tool made with `needsApproval: true`.
const Agent = AgUiServer.layerHttp({
  path: "/agent",
  run: (input) =>
    Stream.unwrap(Effect.map(Chat.empty, (chat) =>
      chat.streamText({ prompt: Bridge.toPrompt(input), toolkit: Tools, maxSteps: 4 }).pipe(
        Bridge.fromStreamParts(input),
        Stream.provideService(IdGenerator.IdGenerator, IdGenerator.defaultIdGenerator)
      )))
})
```

In the browser, `Run.apply` turns that outcome into a run that is `waiting`, with the tool call `waiting` too. `Run.answer` records your answer. It gives back the run, with the interrupt gone and the call `running` or `denied`, and the `resume` entry to send with the next run:

```ts
const interrupt = model.run.interrupts[0]
const answered = Run.answer(model.run, { interruptId: interrupt.id, approved: true })
// Post again with `messages: Run.toMessages(answered.run)` and `resume: [answered.resume]`.
```

`approved: undefined` dismisses the interrupt without an answer, which the server counts as a denial. Pass a `reason` to say why.

> **Note.** Every message comes from the browser, so a forged tool call with a forged answer would run that tool. Where that matters, keep a record of the calls the server asked about and pass `allow` to `Bridge.toPrompt`, which says whether an answer to a call counts.

## Showing where it stands

Four colour roles show where a run, a tool call or a step stands: `agentWorking`, `agentWaiting`, `agentDone` and `agentFailed`, each with a `…Wash` to put behind it. In Tailwind they are `text-agent-waiting`, `bg-agent-waiting-wash` and so on. The starter themes keep each one readable as text, on the background and on its wash.

`@fibre/agent-status` draws one of the four states as an icon and a word, so the state never rests on colour alone. A run has six statuses and the component four, so map them, and show nothing before the run starts or after it is stopped:

```ts
import { AgentStatus } from "#ui/agent-status"

run.status === "idle" || run.status === "cancelled"
  ? ""
  : AgentStatus(h, {
    state: run.status === "working" ? "working" : run.status === "waiting" ? "waiting" : run.status === "done" ? "done" : "failed"
  })
```

Pass `live: true` on one status per page at most, if it should be read out as it changes. `@fibre/tool-call` maps a call's state the same way: `calling` and `running` show as working, and `denied` as failed.

[Building a chat](chat.html) puts the rest of the agent components around a run. Try the result on the [home page](../index.html#try).
