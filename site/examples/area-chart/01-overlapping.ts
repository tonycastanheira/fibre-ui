import type { Html } from "effect/ui/html"
import { AreaChart } from "#ui/area-chart"

export const meta = { title: "Overlapping, not stacked", about: "Without `stacked`, each series starts from zero, so two amounts can be compared directly." }

export default <Msg>(h: Html.H<Msg>) =>
  AreaChart(h, {
    title: "Tickets opened and closed",
    summary: "Closed tickets caught up with new ones by week 5.",
    series: [{ key: "opened", label: "Opened" }, { key: "closed", label: "Closed" }],
    data: [
      { label: "W1", values: { opened: 140, closed: 90 } },
      { label: "W2", values: { opened: 150, closed: 110 } },
      { label: "W3", values: { opened: 130, closed: 120 } },
      { label: "W4", values: { opened: 145, closed: 138 } },
      { label: "W5", values: { opened: 128, closed: 131 } }
    ]
  })
