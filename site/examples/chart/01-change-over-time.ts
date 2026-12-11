import type { Html } from "effect/ui/html"
import { Chart } from "#ui/chart"

export const meta = { title: "One line, in a currency", about: "A single series over time, with `format` writing the axis and the table in euros." }

export default <Msg>(h: Html.H<Msg>) =>
  Chart(h, {
    title: "Monthly revenue",
    summary: "Revenue grew every month but February.",
    kind: "line",
    series: [{ key: "revenue", label: "Revenue" }],
    data: [
      { label: "Jan", values: { revenue: 18200 } },
      { label: "Feb", values: { revenue: 16900 } },
      { label: "Mar", values: { revenue: 21400 } },
      { label: "Apr", values: { revenue: 24800 } },
      { label: "May", values: { revenue: 27300 } },
      { label: "Jun", values: { revenue: 31000 } }
    ],
    format: (value) => `€${(value / 1000).toLocaleString()}k`
  })
