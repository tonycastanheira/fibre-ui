import { MultiSelect, multiSelectLabels } from "../../ui/multi-select.ts"
import { type LabelFixture, noop } from "./fixture.ts"

const chosen = ["Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta", "Eta"].map((label) => ({ value: label.toLowerCase(), label }))

export default {
  component: "multi-select",
  english: multiSelectLabels,
  view: (h, labels) =>
    h.div.children(
      // Folded chips and a search that found nothing.
      MultiSelect(h, {
        id: "fixture-found",
        label: "Theta",
        selected: chosen,
        query: "iota",
        results: [],
        onQuery: () => noop,
        onChange: () => noop,
        labels
      }),
      // Empty, while results load.
      MultiSelect(h, {
        id: "fixture-loading",
        label: "Kappa",
        selected: [],
        query: "lambda",
        results: [{ value: "mu", label: "Mu", group: "Nu", description: "Xi" }],
        loading: true,
        onQuery: () => noop,
        onChange: () => noop,
        labels
      })
    )
} satisfies LabelFixture
