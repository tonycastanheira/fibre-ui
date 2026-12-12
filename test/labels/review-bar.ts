import { ReviewBar, reviewBarLabels } from "../../ui/review-bar.ts"
import { type LabelFixture, noop } from "./fixture.ts"

const now = new Date("2026-12-11T10:00:00Z")
const actions = [
  { id: "a", label: "Lorem" },
  { id: "b", label: "Ipsum", disabled: true, reason: "Dolor" },
  { id: "c", label: "Amet" }
]

export default {
  component: "review-bar",
  english: reviewBarLabels,
  view: (h, labels) =>
    h.div.children(
      // Every state's badge, one saving and the rest saved, with problems and the menu.
      ...(["draft", "in-review", "published", "published-with-changes"] as const).map((state, index) =>
        ReviewBar(h, {
          key: `fixture-${state}`,
          state,
          saving: index === 0,
          savedAt: new Date(now.getTime() - 120_000),
          now,
          actions,
          onAction: () => noop,
          problems: index + 1,
          ...(index % 2 === 0 ? { onShowProblems: () => noop } : {}),
          labels: { ...labels, region: `${labels.region} ${index}` }
        })
      )
    )
} satisfies LabelFixture
