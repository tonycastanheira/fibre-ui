import type { Html } from "effect/ui/html"
import { DonutChart } from "#ui/donut-chart"

export const meta = { title: "More than five parts", about: "Past five slices, the smallest are grouped; `otherLabel` names the group and `totalLabel` the number in the hole." }

export default <Msg>(h: Html.H<Msg>) =>
  DonutChart(h, {
    title: "Spend by category",
    summary: "Staff costs are almost half of the total.",
    totalLabel: "Spent",
    otherLabel: "Everything else",
    format: (value) => `€${value.toLocaleString()}`,
    slices: [
      { label: "Staff", value: 48000 },
      { label: "Rent", value: 21000 },
      { label: "Software", value: 9000 },
      { label: "Travel", value: 6500 },
      { label: "Training", value: 4200 },
      { label: "Supplies", value: 3100 },
      { label: "Catering", value: 1800 }
    ]
  })
