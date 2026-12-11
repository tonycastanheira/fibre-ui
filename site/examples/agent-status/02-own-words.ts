import type { Html } from "effect/ui/html"
import { AgentStatus } from "#ui/agent-status"

export const meta = { title: "Your own words", about: "`label` replaces the state's word, such as a count or what it waits for. Keep it true to the `state`." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex flex-wrap gap-2").children(
    AgentStatus(h, { state: "working", label: "3 of 5 done" }),
    AgentStatus(h, { state: "waiting", label: "Needs approval" }),
    AgentStatus(h, { state: "failed", label: "Timed out" })
  )
