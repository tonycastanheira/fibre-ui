import type { Html } from "effect/ui/html"
import { JsonViewer } from "#ui/json-viewer"

export const meta = { title: "Opened deeper", about: "`open: 3` starts three levels open, for a nested value the reader needs to see at once." }

export default <Msg>(h: Html.H<Msg>) =>
  JsonViewer(h, {
    label: "Shift configuration",
    open: 3,
    value: { ward: "Ward B", shifts: { early: { start: "07:00", staff: 6 }, late: { start: "15:00", staff: 5 }, night: { start: "23:00", staff: 3 } }, cover: true }
  })
