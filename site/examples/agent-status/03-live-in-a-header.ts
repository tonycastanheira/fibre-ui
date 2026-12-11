import type { Html } from "effect/ui/html"
import { AgentStatus } from "#ui/agent-status"

export const meta = { title: "The run's own status", about: "Beside the agent's name, `live: true` makes a screen reader say each new state. Use it on one status per page." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex w-full max-w-sm items-center justify-between rounded-lg border bg-card px-3 py-2").children(
    h.span.class("text-sm font-semibold").children("Billing assistant"),
    AgentStatus(h, { state: "working", live: true })
  )
