import type { Html } from "effect/ui/html"
import { AreaChart } from "#ui/area-chart"

export const meta = { title: "One series, with a unit", about: "A single filled line, short enough for a card, its numbers written with their unit by `format`." }

export default <Msg>(h: Html.H<Msg>) =>
  AreaChart(h, {
    title: "Storage used",
    summary: "Storage has doubled since January.",
    height: 160,
    format: (value) => `${value} GB`,
    series: [{ key: "used", label: "Used" }],
    data: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((label, index) => ({ label, values: { used: 40 + index * 8 } }))
  })
