import type { Html } from "effect/ui/html"
import { RadarChart } from "#ui/radar-chart"

export const meta = { title: "Three profiles, six measures", about: "Each series gets its own colour and marker shape; `format` writes the table's numbers as percentages." }

export default <Msg>(h: Html.H<Msg>) =>
  RadarChart(h, {
    title: "Survey scores by site",
    summary: "The north site leads on every measure but workload.",
    max: 100,
    format: (value) => `${value}%`,
    axes: ["Workload", "Support", "Safety", "Training", "Pay", "Team"],
    series: [
      { key: "north", label: "North", values: [52, 84, 90, 78, 66, 88] },
      { key: "south", label: "South", values: [64, 70, 76, 60, 62, 74] },
      { key: "east", label: "East", values: [48, 62, 80, 55, 58, 70] }
    ]
  })
