import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A list of thousands of rows, such as invoices or log lines, that would be slow to draw all at once.",
    "A list that grows as people scroll, such as a chat or a feed, where only the rows in view should be in the page.",
    "A long table with one row per record, using `VirtualListTable`."
  ],
  whenNotToUse: [
    { text: "A list of up to a few hundred rows. Draw them all: find in page and screen readers see every row.", instead: "table" },
    { text: "A table that scrolls both ways with many columns.", instead: "virtual-grid" },
    { text: "A list people reorder by dragging.", instead: "sortable-list" },
    { text: "Splitting results into pages with numbers.", instead: "pagination" }
  ],
  usage: `
import { VirtualList } from "effect/ui/kit"
import { VirtualListItem, VirtualListItems, VirtualListViewport } from "#ui/virtual-list"

// In the model: \`invoices: Schema.Array(Schema.Struct({ id: Schema.String, number: Schema.String }))\`.
VirtualList(h, {
  props: { count: model.invoices.length, itemSize: 36 },
  view: (virtualList) =>
    VirtualListViewport(h, virtualList, { label: "Invoices" }).children(
      VirtualListItems(h, virtualList).children(
        ...virtualList.items.map((index) => {
          const invoice = model.invoices[index]
          return invoice === undefined
            ? ""
            : VirtualListItem(h, virtualList, { index, key: invoice.id }).children(invoice.number)
        })
      )
    )
})`,
  keyboard: [],
  accessibility: [
    "The list has `role=\"list\"` and each row `role=\"listitem\"`, with `aria-posinset` and `aria-setsize`, so a screen reader says \"3 of 10,000\" even though only a few rows are in the page. In `VirtualListTable`, rows say their place with `aria-rowindex` and the table its size with `aria-rowcount`.",
    "It takes no keys of its own. While its content overflows, the viewport has `tabindex=\"0\"`, so Tab reaches it and the browser's scrolling keys, such as the arrow keys, `PageDown` and `End`, scroll it. The viewport is a `region` named by its `label`, so that Tab stop says what it holds; without one it is named \"Scrolling list\", which says little, so pass one.",
    "The focused row, or the row holding the focused element, stays in the page wherever the list scrolls, so Tab and Shift+Tab go where they would if every row were drawn.",
    "Rows outside the view aren't in the page, so a screen reader's browse mode and the browser's find in page only reach the rows near the view. Give people a search or a filter for long lists.",
    "When the focused row is removed, focus moves to the row now at its place, or to the viewport when the list is empty.",
    "The focused viewport shows the theme's 2px focus outline, drawn just inside its border so nothing around it clips it. Rows have no focus style of their own; style any button or link inside them."
  ],
  motion: "Nothing animates by default. In `VirtualListTable`, a row's background changes over the theme's fast duration on hover; with `prefers-reduced-motion: reduce`, it changes at once. Scrolling is the browser's own. A list that follows its end, or scrolls to it, with `behavior: \"smooth\"` jumps instead under reduced motion.",
  responsive: "The viewport is 320px tall and as wide as its container unless `class` says otherwise; give it a height that suits the screen, such as `h-[60vh]`. Rows are at least 36px tall. Touch scrolling is the browser's own, and the scroll stays inside the viewport rather than carrying on to the page.",
  aiNotes: [
    "The kit's `itemSize` prop is required: the row height to assume until a row is measured. Pass `count`, or `keys` with one key per item.",
    "Draw `virtualList.items`, which holds the indices to draw, not your whole array. Look each one up in your data.",
    "Give every `VirtualListItem` its `index` and a `key` from the item's own id, never the index.",
    "The viewport needs a bounded height. It is 320px by default; set another with `class`. Without one it grows to fit every row and nothing is virtual.",
    "Pass `label` to `VirtualListViewport`, such as \"Invoices\".",
    "`label` is its only text: pass it in the page's language, or the English \"Scrolling list\" is read out.",
    "Space rows with `gap` or padding inside them, not margins, and don't pad `VirtualListItems`: the kit writes its padding to stand in for the rows left out.",
    "`VirtualListItems` carries the kit's mount, so don't chain an `onMount` of your own on it.",
    "For a table, use `VirtualListTable`, `VirtualListTableHeader` with `VirtualListTableHead` cells, `VirtualListTableBody`, `VirtualListTableRow` and `VirtualListTableCell`, and pass `firstPosition: 2` and count the header row in `setSize`, so the row numbers are right. The header stays at the top while the rows scroll."
  ],
  related: ["virtual-grid", "table", "scroll-area", "pagination"]
} satisfies Doc
