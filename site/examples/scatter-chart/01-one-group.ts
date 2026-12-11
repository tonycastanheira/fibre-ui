import type { Html } from "effect/ui/html"
import { ScatterChart } from "#ui/scatter-chart"

export const meta = { title: "One group", about: "Points with no `group` share one colour and shape, and the legend is left out." }

export default <Msg>(h: Html.H<Msg>) =>
  ScatterChart(h, {
    title: "Ward size and waiting time",
    summary: "Bigger wards keep patients waiting a little longer.",
    xLabel: "Beds",
    yLabel: "Wait (min)",
    points: [
      { label: "Ward A", x: 12, y: 18 },
      { label: "Ward B", x: 20, y: 26 },
      { label: "Ward C", x: 28, y: 31 },
      { label: "Ward D", x: 16, y: 22 },
      { label: "Ward E", x: 34, y: 40 },
      { label: "Ward F", x: 24, y: 24 }
    ]
  })
