import type { Html } from "effect/ui/html"
import type { Run } from "fibre-ui"
import { ToolCall } from "#ui/tool-call"

export const meta = { title: "The other states", about: "Preparing while the model writes the arguments, then waiting for you, or failed. Half-written arguments show as they came." }

const call = (state: Run.ToolCallState, args: string): Run.ToolCall => ({ _tag: "ToolCall", id: `example-${state}`, name: "update_rota", args, state })

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid w-full max-w-lg gap-2").children(
    ToolCall(h, { call: call("calling", '{"ward":"7","date":"2026-12-') }),
    ToolCall(h, { call: call("waiting", '{"ward":"7","date":"2026-12-13","add":1}') }),
    ToolCall(h, { call: call("failed", '{"ward":"9","date":"2026-12-13"}') })
  )
