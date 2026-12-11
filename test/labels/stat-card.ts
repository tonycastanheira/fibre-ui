import { StatCard, statCardLabels } from "../../ui/stat-card.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "stat-card",
  english: statCardLabels,
  view: (h, labels) =>
    h.div.children(
      StatCard(h, { label: "Learners", value: "1 240", change: "+8%", trend: "up", labels }),
      StatCard(h, { label: "Errors", value: "3", change: "-2", trend: "down", labels }),
      StatCard(h, { label: "Courses", value: "12", change: "0", trend: "flat", labels })
    )
} satisfies LabelFixture
