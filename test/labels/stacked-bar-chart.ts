import { StackedBarChart, stackedBarChartLabels } from "../../ui/stacked-bar-chart.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "stacked-bar-chart",
  english: stackedBarChartLabels,
  // No `summary`, so the faked `labels.summary` is the sentence under the title.
  view: (h, labels) =>
    StackedBarChart(h, {
      label: "Wards",
      categories: [{ id: "a", label: "Ward A" }, { id: "b", label: "Ward B" }],
      series: [{ id: "x", label: "Early", values: [3, 4] }, { id: "y", label: "Late", values: [2, 6] }],
      labels
    })
} satisfies LabelFixture
