import { AreaChart, areaChartLabels } from "../../ui/area-chart.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "area-chart",
  english: areaChartLabels,
  view: (h, labels) =>
    AreaChart(h, {
      title: "Visitas",
      summary: "Sobem em março.",
      stacked: true,
      series: [{ key: "a", label: "Loja" }, { key: "b", label: "Sítio" }],
      data: [{ label: "jan", values: { a: 3, b: 4 } }, { label: "fev", values: { a: 5, b: 2 } }],
      locale: "pt-BR",
      labels
    })
} satisfies LabelFixture
