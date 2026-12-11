import { SortableList, sortableListLabels } from "../../ui/sortable-list.ts"
import { type LabelFixture, noop } from "./fixture.ts"

export default {
  component: "sortable-list",
  english: sortableListLabels,
  view: (h, labels) =>
    SortableList(h, {
      key: "fixture",
      label: "Priorities",
      rows: [{ id: "a", label: "Alpha" }, { id: "b", label: "Beta" }],
      onReorder: () => noop,
      labels
    })
} satisfies LabelFixture
