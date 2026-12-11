import { Reasoning, reasoningLabels } from "../../ui/reasoning.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "reasoning",
  english: reasoningLabels,
  view: (h, labels) =>
    h.div.children(
      Reasoning(h, { reasoning: { _tag: "Reasoning", id: "r1", text: "Weighing the options.", streaming: true }, labels }),
      Reasoning(h, { reasoning: { _tag: "Reasoning", id: "r2", text: "Weighed them.", streaming: false }, labels })
    )
} satisfies LabelFixture
