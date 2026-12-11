import type { Html } from "effect/ui/html"
import { ActivityLog } from "#ui/activity-log"

export const meta = { title: "With a failure", about: "A failed line keeps its cross and its words, so it never rests on the red alone. `detail` says what went wrong." }

export default <Msg>(h: Html.H<Msg>) =>
  ActivityLog(h, {
    label: "Ward report activity",
    activities: [
      { id: "beds", title: "count_beds", state: "done", detail: "42 beds across 3 wards" },
      { id: "rota", title: "read_rota", state: "failed", detail: "The rota file is locked by another user" },
      { id: "report", title: "write_report", state: "waiting", detail: "Waiting for you to choose: retry or skip the rota" }
    ]
  })
