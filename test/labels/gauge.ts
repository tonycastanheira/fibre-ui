import { Gauge, gaugeLabels } from "../../ui/gauge.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "gauge",
  english: gaugeLabels,
  view: (h, labels) =>
    Gauge(h, {
      label: "Tempo de resposta",
      value: 1800,
      max: 3000,
      bands: [{ to: 2000, label: "Bom", color: "var(--chart-2)" }, { to: 3000, label: "Lento", color: "var(--chart-4)" }],
      locale: "pt-BR",
      labels
    })
} satisfies LabelFixture
