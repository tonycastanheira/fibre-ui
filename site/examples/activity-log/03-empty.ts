import type { Html } from "effect/ui/html"
import { ActivityLog } from "#ui/activity-log"

export const meta = { title: "Before anything happens", about: "With no activities it shows `emptyLabel` in place of the list." }

export default <Msg>(h: Html.H<Msg>) =>
  ActivityLog(h, { label: "Agent activity", activities: [], emptyLabel: "The agent hasn't started yet." })
