import type { Html } from "effect/ui/html"
import { ScatterChart } from "#ui/scatter-chart"

export const meta = { title: "Formatted and short", about: "`format` writes both axes and the table, and a lower `height` fits a dashboard row." }

export default <Msg>(h: Html.H<Msg>) =>
  ScatterChart(h, {
    title: "Deal size and days to close",
    summary: "Larger deals take longer to close, in both regions.",
    xLabel: "Deal (€)",
    yLabel: "Days",
    height: 220,
    format: (value) => (value >= 1000 ? `${value / 1000}k` : String(value)),
    points: [
      { label: "Deal 101", x: 4000, y: 12, group: "North" },
      { label: "Deal 102", x: 12000, y: 30, group: "North" },
      { label: "Deal 103", x: 25000, y: 55, group: "North" },
      { label: "Deal 201", x: 6000, y: 20, group: "South" },
      { label: "Deal 202", x: 18000, y: 38, group: "South" },
      { label: "Deal 203", x: 31000, y: 70, group: "South" }
    ]
  })
