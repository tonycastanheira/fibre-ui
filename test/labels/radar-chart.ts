import { RadarChart } from "../../ui/radar-chart.ts"
import type { LabelFixture } from "./fixture.ts"

// The chart takes its one fixed text, the words that open the table, as
// `dataLabel`; the rest is the caller's, and numbers are written for `locale`.
export default {
  component: "radar-chart",
  english: { dataLabel: "Show data", dataRegion: ({ title }: { title: string }) => `${title}, data` },
  view: (h, labels) =>
    RadarChart(h, {
      title: "Lorem",
      summary: "Ipsum",
      axes: ["Alpha", "Beta", "Gamma"],
      series: [{ key: "a", label: "Delta", values: [1.5, 2, 3] }],
      max: 4,
      locale: "pt-BR",
      dataLabel: labels.dataLabel,
      labels: { dataRegion: labels.dataRegion }
    })
} satisfies LabelFixture
