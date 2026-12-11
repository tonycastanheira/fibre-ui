import { DonutChart, donutChartLabels } from "../../ui/donut-chart.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "donut-chart",
  english: donutChartLabels,
  // Six slices, so the smallest two are grouped under `other`.
  view: (h, labels) =>
    DonutChart(h, {
      title: "Wards",
      summary: "Most beds are on ward A.",
      slices: ["A", "B", "C", "D", "E", "F"].map((ward, index) => ({ label: `Ward ${ward}`, value: 60 - index * 10 })),
      labels
    })
} satisfies LabelFixture
