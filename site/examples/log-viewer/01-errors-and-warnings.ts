import type { Html } from "effect/ui/html"
import { LogViewer } from "#ui/log-viewer"

export const meta = { title: "Errors and warnings only", about: "`levels` filters the lines, such as from a toggle group above the log." }

export default <Msg>(h: Html.H<Msg>) =>
  LogViewer(h, {
    label: "Sync log, problems only",
    levels: ["warn", "error"],
    lines: [
      { time: "08:00:01", level: "info", message: "Sync started for 4 wards" },
      { time: "08:00:03", level: "warn", message: "Ward C roster has 2 unfilled shifts" },
      { time: "08:00:04", level: "debug", message: "Fetched 212 records" },
      { time: "08:00:06", level: "error", message: "Ward D: timed out after 30 s" },
      { time: "08:00:07", level: "info", message: "Sync finished with 1 error" }
    ]
  })
