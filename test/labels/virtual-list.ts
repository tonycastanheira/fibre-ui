import { VirtualList } from "effect/ui/kit"
import { VirtualListItem, VirtualListItems, VirtualListViewport } from "../../ui/virtual-list.ts"
import type { LabelFixture } from "./fixture.ts"

// Its one piece of text comes through `label`, whose English default is
// "Scrolling list"; it has no `labels` option.
const rows = ["Ana", "Rui", "Sara"]

export default {
  component: "virtual-list",
  english: { label: "Scrolling list" },
  view: (h, labels) =>
    VirtualList(h, {
      key: "fixture",
      props: { count: rows.length, itemSize: 36, initialCount: 3 },
      view: (virtualList) =>
        VirtualListViewport(h, virtualList, { label: labels.label }).children(
          VirtualListItems(h, virtualList).children(
            virtualList.items.map((index) => VirtualListItem(h, virtualList, { index, key: String(index) }).children(rows[index] ?? ""))
          )
        )
    })
} satisfies LabelFixture
