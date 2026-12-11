import { Plan, planLabels } from "../../ui/plan.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "plan",
  english: planLabels,
  view: (h, labels) =>
    Plan(h, {
      title: "Lorem",
      tasks: [
        { id: "a", label: "Alpha", state: "pending" },
        { id: "b", label: "Beta", state: "working" },
        { id: "c", label: "Gamma", state: "done" },
        { id: "d", label: "Delta", state: "failed", detail: "Ipsum" },
        { id: "e", label: "Epsilon", state: "skipped" }
      ],
      labels
    })
} satisfies LabelFixture
