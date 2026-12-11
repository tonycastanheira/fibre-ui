import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow, TableSortButton } from "#ui/table"

export const meta = { title: "Sortable columns", about: "A `TableSortButton` in each header sorts in `update`; the same direction goes to `sort` on its `TableHead`, so it's announced." }

const wards = [
  { id: "4a", name: "Ward 4A", beds: 24, free: 3 },
  { id: "4b", name: "Ward 4B", beds: 18, free: 6 },
  { id: "6", name: "Ward 6", beds: 30, free: 1 },
  { id: "9", name: "Ward 9", beds: 12, free: 4 }
] as const

const Column = Schema.Literals(["name", "beds", "free"])
const Message = UiSchema.TaggedEnum({ Sorted: { column: Column } })

const Demo = Html.component({
  name: "ExampleTableSortableColumns",
  model: Schema.Struct({ column: Column, ascending: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ column: "free" as const, ascending: false }),
  update: { Sorted: ($, { column }) => ({ column, ascending: $.model.column === column ? !$.model.ascending : true }) },
  view: (h, model) => {
    const sorted = [...wards].sort((a, b) => (a[model.column] < b[model.column] ? -1 : 1) * (model.ascending ? 1 : -1))
    const direction = (column: typeof Column.Type) => model.column !== column ? "none" : model.ascending ? "ascending" : "descending"
    const head = (column: typeof Column.Type, label: string, end: boolean) =>
      TableHead(h, { sort: direction(column), class: end ? "text-end" : "" }).children(
        TableSortButton(h, { direction: direction(column) }).on("click", Message.Sorted({ column })).children(label)
      )
    return TableContainer(h, { class: "w-full max-w-md rounded-lg border bg-card" }).children(
      Table(h).attr("aria-label", "Free beds by ward").children(
        TableHeader(h).children(TableRow(h).children(head("name", "Ward", false), head("beds", "Beds", true), head("free", "Free", true))),
        TableBody(h).children(
          sorted.map((ward) =>
            TableRow(h).key(ward.id).children(
              TableHead(h, { scope: "row", class: "font-medium text-foreground" }).children(ward.name),
              TableCell(h, { class: "text-end" }).children(String(ward.beds)),
              TableCell(h, { class: "text-end" }).children(String(ward.free))
            )
          )
        )
      )
    )
  }
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "table-sortable-columns" })
