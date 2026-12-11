import { ScatterChart, scatterChartLabels } from "../../ui/scatter-chart.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "scatter-chart",
  english: scatterChartLabels,
  view: (h, labels) =>
    ScatterChart(h, {
      title: "Weight against time",
      summary: "Heavier pages load slower.",
      points: [{ label: "Home", x: 120, y: 1.2, group: "Mobile" }, { label: "Docs", x: 300, y: 2.4, group: "Desktop" }],
      xLabel: "Weight (kB)",
      yLabel: "Load (s)",
      labels
    })
} satisfies LabelFixture
