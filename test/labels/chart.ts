import { Chart, chartLabels } from "../../ui/chart.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "chart",
  english: chartLabels,
  view: (h, labels) =>
    Chart(h, {
      title: "Visits",
      summary: "Visits rose in March.",
      kind: "bar",
      series: [{ key: "visits", label: "Visits" }],
      data: [{ label: "Jan", values: { visits: 12 } }, { label: "Mar", values: { visits: 30 } }],
      labels
    })
} satisfies LabelFixture
