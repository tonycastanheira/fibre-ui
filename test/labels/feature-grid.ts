import { FeatureGrid, featureGridLabels } from "../../ui/feature-grid.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "feature-grid",
  english: featureGridLabels,
  view: (h, labels) =>
    FeatureGrid(h, {
      label: "Recursos",
      items: [
        { title: "Temas", description: "Cores para cada marca.", href: "#temas" },
        { title: "Gráficos", description: "Números claros.", href: "#graficos" }
      ],
      labels
    })
} satisfies LabelFixture
