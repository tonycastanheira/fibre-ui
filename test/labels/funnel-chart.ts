import { FunnelChart, funnelChartLabels } from "../../ui/funnel-chart.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "funnel-chart",
  english: funnelChartLabels,
  view: (h, labels) =>
    FunnelChart(h, {
      title: "Inscrições",
      summary: "A maioria sai no pagamento.",
      steps: [{ label: "Visitas", value: 4000 }, { label: "Registo", value: 1000 }, { label: "Compra", value: 200 }],
      locale: "pt-BR",
      labels
    })
} satisfies LabelFixture
