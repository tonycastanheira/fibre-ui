import { SearchInput, searchInputLabels } from "../../ui/search-input.ts"
import { type LabelFixture, noop } from "./fixture.ts"

export default {
  component: "search-input",
  english: searchInputLabels,
  view: (h, labels) =>
    SearchInput(h, { key: "fixture", label: "Find a lesson", value: "heart", onUpdate: () => noop, onClear: () => noop, labels })
} satisfies LabelFixture
