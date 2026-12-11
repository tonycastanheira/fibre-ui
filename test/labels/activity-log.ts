import { ActivityLog } from "../../ui/activity-log.ts"
import { agentStateLabels } from "../../ui/agent-status.ts"
import type { LabelFixture } from "./fixture.ts"

// The log takes its text as `emptyLabel` and `stateLabels`. It is drawn
// twice: empty, and with a line in every state.
export default {
  component: "activity-log",
  english: { empty: "Nothing yet.", states: agentStateLabels },
  view: (h, labels) =>
    h.div.children(
      ActivityLog(h, { label: "Registo", activities: [], emptyLabel: labels.empty }),
      ActivityLog(h, {
        label: "Registo",
        stateLabels: labels.states,
        activities: (["working", "waiting", "done", "failed"] as const).map((state) => ({
          id: state,
          title: "buscar_dados",
          state,
          detail: "pronto"
        }))
      })
    )
} satisfies LabelFixture
