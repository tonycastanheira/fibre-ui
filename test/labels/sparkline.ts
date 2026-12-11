import { Sparkline, sparklineLabels } from "../../ui/sparkline.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "sparkline",
  english: sparklineLabels,
  view: (h, labels) =>
    h.div.children(
      Sparkline(h, { label: "Signups", values: [12, 20, 34, 30], labels }),
      Sparkline(h, { label: "Visits", values: [], labels })
    )
} satisfies LabelFixture
