import type { Html } from "effect/ui/html"
import { LogViewer } from "#ui/log-viewer"

export const meta = { title: "Nothing to show", about: "When the filter leaves no lines, `emptyLabel` says so in words that fit." }

export default <Msg>(h: Html.H<Msg>) =>
  LogViewer(h, {
    label: "Nightly backup, errors",
    levels: ["error"],
    emptyLabel: "No errors in last night's backup.",
    lines: [
      { time: "02:00:00", level: "info", message: "Backup started" },
      { time: "02:04:12", level: "info", message: "Backup finished: 1.2 GB" }
    ]
  })
