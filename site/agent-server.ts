// The small server behind the site's real-model page, `agent.html`. It serves
// one AG-UI agent with `effect/ai`'s `AgUiServer`, on a model from OpenAI's
// Chat Completions API, and asks before it runs its one tool.
//
//   OPENAI_API_KEY=sk-… bun site/agent-server.ts
//
// The key is read from the environment when the server starts, and only the
// server sees it: the page never holds it. `FIBRE_AGENT_MODEL` picks the
// model ("gpt-5-mini" by default) and `FIBRE_AGENT_PORT` the port (5210).
// The static site doesn't build or need this file.
import { Effect, Layer, Schema, Stream } from "effect"
import { AgUiServer, AiError, Chat, IdGenerator, LanguageModel, Prompt, Tool, Toolkit } from "effect/ai"
import type { Response as AiResponse } from "effect/ai"
import { HttpRouter, HttpServer } from "effect/http"
import { Bridge } from "fibre-ui"

declare const Bun: {
  readonly serve: (options: { readonly port: number; readonly fetch: (request: Request) => Promise<Response> }) => unknown
}

const env = (name: string): string | undefined => {
  const value = process.env[name]?.trim()
  return value === undefined || value === "" ? undefined : value
}

const key = env("OPENAI_API_KEY")
if (key === undefined) {
  console.error("Set OPENAI_API_KEY to an OpenAI API key, then run this again: OPENAI_API_KEY=sk-… bun site/agent-server.ts")
  process.exit(1)
}
const modelName = env("FIBRE_AGENT_MODEL") ?? "gpt-5-mini"
const port = Number(env("FIBRE_AGENT_PORT") ?? "5210")

// The tool: it changes something, so the person approves it first.
const Enrol = Tool.make("enrol", {
  description: "Enrols the learner in a course. Ask only when they want to enrol.",
  parameters: Schema.Struct({ course: Schema.String }),
  success: Schema.String,
  needsApproval: true
})
const Tools = Toolkit.make(Enrol)
const ToolsLayer = Tools.toLayer({ enrol: ({ course }) => Effect.succeed(`Enrolled in "${course}". It starts on Monday.`) })

const system = "You are a tutor on a learning platform for nurses. Answer in a few short sentences. " +
  "When the learner asks to join a course, call the enrol tool."

// The prompt as Chat Completions messages.
const messagesOf = (prompt: Prompt.Prompt): ReadonlyArray<unknown> =>
  prompt.content.flatMap((message): ReadonlyArray<unknown> => {
    switch (message.role) {
      case "system":
        return [{ role: "system", content: message.content }]
      case "user":
        return [{
          role: "user",
          content: message.content.flatMap((part) => (part.type === "text" ? [part.text] : [])).join("\n")
        }]
      case "assistant": {
        const text = message.content.flatMap((part) => (part.type === "text" ? [part.text] : [])).join("")
        const calls = message.content.flatMap((part) =>
          part.type === "tool-call"
            ? [{ id: part.id, type: "function", function: { name: part.name, arguments: JSON.stringify(part.params) } }]
            : []
        )
        return text === "" && calls.length === 0
          ? []
          : [{ role: "assistant", content: text === "" ? null : text, ...(calls.length === 0 ? {} : { tool_calls: calls }) }]
      }
      case "tool":
        return message.content.flatMap((part) =>
          part.type === "tool-result" ? [{ role: "tool", tool_call_id: part.id, content: JSON.stringify(part.result) }] : []
        )
    }
  })

const Completion = Schema.Struct({
  choices: Schema.NonEmptyArray(Schema.Struct({
    finish_reason: Schema.String,
    message: Schema.Struct({
      content: Schema.NullOr(Schema.String),
      tool_calls: Schema.optional(Schema.Array(Schema.Struct({
        id: Schema.String,
        function: Schema.Struct({ name: Schema.String, arguments: Schema.String })
      })))
    })
  })),
  usage: Schema.optional(Schema.Struct({ prompt_tokens: Schema.Number, completion_tokens: Schema.Number }))
})

const failure = (description: string) =>
  AiError.make({ module: "agent-server", method: "complete", reason: new AiError.UnknownError({ description }) })

// One request, the whole answer at once, as the parts `effect/ai` reads.
const complete = (options: LanguageModel.ProviderOptions) =>
  Effect.gen(function*() {
    const response = yield* Effect.tryPromise({
      try: () =>
        fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
          body: JSON.stringify({
            model: modelName,
            messages: messagesOf(options.prompt),
            tools: options.tools.map((tool) => ({
              type: "function",
              function: { name: tool.name, description: Tool.getDescription(tool), parameters: Tool.getJsonSchema(tool) }
            }))
          })
        }).then(async (answer) => ({ ok: answer.ok, status: answer.status, body: await answer.json() as unknown })),
      catch: () => failure("Couldn't reach OpenAI.")
    })
    if (!response.ok) return yield* failure(`OpenAI answered ${response.status}.`)
    const { choices, usage } = yield* Schema.decodeUnknownEffect(Completion)(response.body).pipe(
      Effect.mapError(() => failure("OpenAI's answer wasn't in the shape expected."))
    )
    const { finish_reason, message } = choices[0]
    const text = message.content ?? ""
    const parts: ReadonlyArray<AiResponse.StreamPartEncoded> = [
      ...(text === ""
        ? []
        : [
          { type: "text-start", id: "text" } as const,
          { type: "text-delta", id: "text", delta: text } as const,
          { type: "text-end", id: "text" } as const
        ]),
      ...(message.tool_calls ?? []).map((call) => ({
        type: "tool-call" as const,
        id: call.id,
        name: call.function.name,
        params: JSON.parse(call.function.arguments) as unknown,
        providerExecuted: false
      })),
      {
        type: "finish",
        reason: finish_reason === "tool_calls" ? "tool-calls" : finish_reason === "length" ? "length" : "stop",
        usage: {
          inputTokens: { total: usage?.prompt_tokens },
          outputTokens: { total: usage?.completion_tokens }
        }
      }
    ]
    return parts
  })

const OpenAi = Layer.effect(LanguageModel.LanguageModel)(LanguageModel.make({
  // The agent only streams.
  generateText: () => Effect.fail(failure("This model only streams.")),
  streamText: (options) => Stream.fromIterableEffect(complete(options))
}))

// Each run: the conversation and any answers to approvals in, AG-UI events out.
const Agent = AgUiServer.layerHttp({
  path: "/agent",
  run: (input) =>
    Stream.unwrap(Effect.map(Chat.empty, (chat) =>
      chat.streamText({ prompt: Prompt.prependSystem(Bridge.toPrompt(input), system), toolkit: Tools, maxSteps: 4 }).pipe(
        Bridge.fromStreamParts(input),
        Stream.provideService(IdGenerator.IdGenerator, IdGenerator.defaultIdGenerator)
      )))
})

const app = HttpRouter.toWebHandler(
  Agent.pipe(
    Layer.provide(HttpRouter.cors({ allowedOrigins: ["http://localhost:5200", "http://localhost:5201"] })),
    Layer.provide([OpenAi, ToolsLayer, HttpServer.layerServices])
  )
)

Bun.serve({ port, fetch: (request) => app.handler(request) })
console.log(`The agent is at http://localhost:${port}/agent, using ${modelName}. Open agent.html on the site to talk to it.`)
