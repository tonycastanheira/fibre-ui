import { Heatmap } from "../../ui/heatmap.ts"
import type { LabelFixture } from "./fixture.ts"

// No text of its own: every word comes from the caller, and numbers follow `locale`.
export default {
  component: "heatmap",
  english: {},
  view: (h) =>
    Heatmap(h, {
      title: "Registos por dia",
      rows: ["Seg", "Ter"],
      columns: ["Manhã", "Tarde"],
      values: [[1200, 30], [4, 2500]],
      locale: "pt-BR"
    })
} satisfies LabelFixture
