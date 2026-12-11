import { agentStateLabels, AgentStatus } from "../../ui/agent-status.ts"
import type { LabelFixture } from "./fixture.ts"

// A status takes its word as `label`, translated from `agentStateLabels`.
export default {
  component: "agent-status",
  english: agentStateLabels,
  view: (h, labels) =>
    h.div.children(
      ...(["working", "waiting", "done", "failed"] as const).map((state) => AgentStatus(h, { state, label: labels[state] }))
    )
} satisfies LabelFixture
