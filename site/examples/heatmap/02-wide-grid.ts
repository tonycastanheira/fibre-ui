import type { Html } from "effect/ui/html"
import { Heatmap } from "#ui/heatmap"

export const meta = { title: "A wide grid that scrolls", about: "Twenty-four columns scroll sideways in a box keyboard users can focus; `scrollLabel` names it." }

const hours = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, "0"))
const load = (peak: number) => hours.map((_, hour) => Math.max(0, Math.round(peak - Math.abs(hour - 14) * (peak / 10))))

export default <Msg>(h: Html.H<Msg>) =>
  Heatmap(h, {
    title: "Requests by hour",
    summary: "Traffic peaks mid-afternoon on weekdays.",
    scrollLabel: "Requests by hour, scrolls sideways",
    rows: ["Weekdays", "Weekends"],
    columns: hours,
    values: [load(60), load(25)]
  })
