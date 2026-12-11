import type { Html } from "effect/ui/html"
import { LogViewer } from "#ui/log-viewer"

export const meta = { title: "Long lines, no wrapping", about: "`wrap: false` keeps each message on one line, so stack traces and paths stay readable; the box scrolls sideways." }

export default <Msg>(h: Html.H<Msg>) =>
  LogViewer(h, {
    label: "Build output",
    wrap: false,
    lines: [
      { time: "10:14:02", level: "info", message: "Compiling src/reports/monthly-occupancy/summary-by-ward-and-shift.ts" },
      { time: "10:14:05", level: "error", message: "TypeError: Cannot read properties of undefined (reading 'beds') at summarise (src/reports/monthly-occupancy/summary.ts:48:17)" },
      { time: "10:14:05", level: "info", message: "Build failed in 3.1 s" }
    ]
  })
