import { ComparisonTable, comparisonTableLabels } from "../../ui/comparison-table.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "comparison-table",
  english: comparisonTableLabels,
  view: (h, labels) =>
    ComparisonTable(h, {
      caption: "Plans",
      plans: ["Basic", "Team"],
      sections: [{ title: "Limits", rows: [{ feature: "Exports", values: [false, true] }, { feature: "Storage", values: ["1 GB", "10 GB"] }] }],
      highlight: 1,
      labels
    })
} satisfies LabelFixture
