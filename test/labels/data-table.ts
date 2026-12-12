import { DataTable, dataTableLabels } from "../../ui/data-table.ts"
import { type LabelFixture, noop } from "./fixture.ts"

type Item = { readonly id: string; readonly name: string }

const common = {
  columns: [
    { id: "name", header: "Dolor", cell: (item: Item) => item.name, sortable: true },
    { id: "code", header: "Amet", cell: (item: Item) => item.id, hideable: true }
  ],
  rowId: (item: Item) => item.id,
  onQuery: () => noop,
  filters: [{ id: "kind", label: "Lorem", options: [{ value: "a", label: "Sit" }] }],
  onSelect: () => noop,
  bulkActions: [{ id: "x", label: "Ipsum", destructive: true }],
  onBulkAction: () => noop,
  onHidden: () => noop,
  onExport: () => noop,
  onRowOpen: () => noop
}

export default {
  component: "data-table",
  english: dataTableLabels,
  view: (h, labels) =>
    h.div.children(
      // Rows on the page all selected, so the count, "select all" and the bulk actions show; a filter is active.
      DataTable(h, {
        ...common,
        id: "fixture",
        label: "Alpha",
        rows: [{ id: "a", name: "Alpha" }, { id: "b", name: "Beta" }],
        total: 90,
        query: { search: "Gamma", sort: { column: "name", direction: "ascending" }, filters: { kind: ["a"] }, page: 2, pageSize: 25 },
        loading: false,
        selected: ["a", "b"],
        labels
      }),
      // Loading over rows: the spinner.
      DataTable(h, {
        ...common,
        id: "loading",
        label: "Beta",
        rows: [{ id: "c", name: "Delta" }],
        total: 1,
        query: { search: "", filters: {}, page: 1, pageSize: 25 },
        loading: true,
        selected: [],
        allSelected: false,
        labels
      }),
      // Nothing matches: the empty state, and every row selected across pages.
      DataTable(h, {
        ...common,
        id: "empty",
        label: "Gamma",
        rows: [],
        total: 0,
        query: { search: "Zeta", filters: {}, page: 1, pageSize: 25 },
        loading: false,
        selected: [],
        allSelected: true,
        labels
      })
    )
} satisfies LabelFixture
