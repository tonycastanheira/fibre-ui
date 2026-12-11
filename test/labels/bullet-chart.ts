import { BulletChart, bulletChartLabels } from "../../ui/bullet-chart.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "bullet-chart",
  english: bulletChartLabels,
  view: (h, labels) =>
    BulletChart(h, { label: "Vendas", value: 72, target: 80, max: 100, ranges: [50, 75], locale: "pt-BR", labels })
} satisfies LabelFixture
