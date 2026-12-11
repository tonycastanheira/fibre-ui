import type { Html } from "effect/ui/html"
import { Chart } from "#ui/chart"

export const meta = { title: "Short, with your own words", about: "A lower `height` for a dashboard tile, and `dataLabel` naming the table for what it holds." }

export default <Msg>(h: Html.H<Msg>) =>
  Chart(h, {
    title: "Admissions by ward",
    summary: "Ward B took the most admissions this week.",
    kind: "bar",
    height: 160,
    dataLabel: "Show admissions as a table",
    series: [{ key: "planned", label: "Planned" }, { key: "emergency", label: "Emergency" }],
    data: [
      { label: "Ward A", values: { planned: 14, emergency: 9 } },
      { label: "Ward B", values: { planned: 18, emergency: 15 } },
      { label: "Ward C", values: { planned: 11, emergency: 6 } },
      { label: "Ward D", values: { planned: 8, emergency: 12 } }
    ]
  })
