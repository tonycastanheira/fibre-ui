import type { Html } from "effect/ui/html"
import type { Run } from "fibre-ui"
import { ActivityLog, activityOf } from "#ui/activity-log"

export const meta = { title: "From a run", about: "`activityOf(run)` lists each tool call, then each step under way. Map the result to name tools for people." }

const run: Run.Run = {
  status: "working",
  items: [
    { _tag: "ToolCall", id: "c1", name: "find_invoices", args: '{"month":"2026-11"}', state: "done", result: { count: 14 } },
    { _tag: "ToolCall", id: "c2", name: "flag_overdue", args: '{"days":30}', state: "running" }
  ],
  steps: ["Drafting the reminder"],
  interrupts: []
}

const names: Record<string, string> = { find_invoices: "Find November's invoices", flag_overdue: "Flag the overdue ones" }

export default <Msg>(h: Html.H<Msg>) =>
  ActivityLog(h, {
    label: "Invoice run activity",
    activities: activityOf(run).map((activity) => ({ ...activity, title: names[activity.title] ?? activity.title }))
  })
