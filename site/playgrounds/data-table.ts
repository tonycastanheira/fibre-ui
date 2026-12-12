import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { type Column, DataTable, TableQuery } from "#ui/data-table"
import { playground } from "../playground.ts"

type Person = { readonly id: string; readonly name: string; readonly role: string; readonly courses: number }

const names = ["Ana Costa", "Ben Doyle", "Chloe Evans", "Dev Fraser", "Ewa Gill", "Femi Hart", "Grace Iqbal", "Hugo Jones", "Isla Adams", "Jun Bello"]
const roles = ["Nurse", "Doctor", "Porter"]

const people: ReadonlyArray<Person> = Array.from({ length: 120 }, (_, index) => ({
  id: `p${index + 1}`,
  name: `${names[index % names.length]} ${Math.floor(index / names.length) + 1}`,
  role: roles[index % roles.length] ?? "",
  courses: (index * 7) % 13
}))

const columns: ReadonlyArray<Column<Person>> = [
  { id: "name", header: "Name", cell: (person) => person.name, sortable: true },
  { id: "role", header: "Role", cell: (person) => person.role, hideable: true },
  { id: "courses", header: "Courses", cell: (person) => String(person.courses), sortable: true, align: "end", hideable: true }
]

// The server's part, done in place: search, filter, sort and page.
const answer = (query: TableQuery) => {
  const chosen = query.filters["role"] ?? []
  const matching = people
    .filter((person) => person.name.toLowerCase().includes(query.search.trim().toLowerCase()))
    .filter((person) => chosen.length === 0 || chosen.includes(person.role))
  const sort = query.sort
  const sorted = sort === undefined ? matching : [...matching].sort((a, b) => {
    const order = sort.column === "courses" ? a.courses - b.courses : a.name.localeCompare(b.name)
    return sort.direction === "ascending" ? order : -order
  })
  return { rows: sorted.slice((query.page - 1) * query.pageSize, query.page * query.pageSize), total: matching.length }
}

const Message = UiSchema.TaggedEnum({
  Queried: { query: TableQuery },
  Selected: { ids: Schema.Array(Schema.String), all: Schema.Boolean },
  Hid: { ids: Schema.Array(Schema.String) },
  Cleared: {}
})

const Demo = Html.component({
  name: "PlaygroundDataTable",
  props: Schema.Struct({
    selection: Schema.Boolean,
    filters: Schema.Boolean,
    columns: Schema.Boolean,
    exportable: Schema.Boolean,
    loading: Schema.Boolean,
    empty: Schema.Boolean
  }),
  model: Schema.Struct({ query: TableQuery, selected: Schema.Array(Schema.String), all: Schema.Boolean, hidden: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ query: { search: "", filters: {}, page: 1, pageSize: 25 }, selected: [], all: false, hidden: [] }),
  update: {
    Queried: ($, { query }) => ({ ...$.model, query }),
    Selected: ($, { all, ids }) => ({ ...$.model, selected: ids, all }),
    Hid: ($, { ids }) => ({ ...$.model, hidden: ids }),
    Cleared: ($) => ({ ...$.model, selected: [], all: false })
  },
  view: (h, model) => {
    const props = h.props
    const page = props.empty ? { rows: [], total: 0 } : answer(model.query)
    return h.div.class("w-full").children(
      DataTable(h, {
        id: "playground-people",
        label: "People",
        columns,
        rows: page.rows,
        rowId: (person) => person.id,
        rowLabel: (person) => person.name,
        total: page.total,
        query: model.query,
        loading: props.loading,
        onQuery: (query) => Message.Queried({ query }),
        filters: props.filters ? [{ id: "role", label: "Role", options: roles.map((role) => ({ value: role, label: role })) }] : undefined,
        ...(props.selection
          ? {
            selected: model.selected,
            allSelected: model.all,
            onSelect: (ids: ReadonlyArray<string>, all: boolean) => Message.Selected({ ids, all }),
            bulkActions: [{ id: "assign", label: "Assign a course" }, { id: "remove", label: "Remove", destructive: true }],
            onBulkAction: () => Message.Cleared()
          }
          : {}),
        ...(props.columns ? { hidden: model.hidden, onHidden: (ids: ReadonlyArray<string>) => Message.Hid({ ids }) } : {}),
        ...(props.exportable ? { onExport: () => Message.Cleared() } : {}),
        class: "max-h-96"
      })
    )
  }
})

export default playground({
  name: "data-table",
  controls: [
    { kind: "toggle", name: "selection", label: "Selection", initial: true },
    { kind: "toggle", name: "filters", label: "Filter", initial: true },
    { kind: "toggle", name: "columns", label: "Columns menu", initial: true },
    { kind: "toggle", name: "exportable", label: "Export", initial: false },
    { kind: "toggle", name: "loading", label: "Loading", initial: false },
    { kind: "toggle", name: "empty", label: "No rows", initial: false }
  ],
  render: (h, values) =>
    Demo(h, {
      key: "data-table-playground",
      props: {
        selection: values.on("selection"),
        filters: values.on("filters"),
        columns: values.on("columns"),
        exportable: values.on("exportable"),
        loading: values.on("loading"),
        empty: values.on("empty")
      }
    }),
  code: (values) => {
    const lines = [
      `id: "people"`,
      `label: "People"`,
      `columns: [
    { id: "name", header: "Name", cell: (person) => person.name, sortable: true },
    { id: "role", header: "Role", cell: (person) => person.role, hideable: true },
    { id: "courses", header: "Courses", cell: (person) => String(person.courses), sortable: true, align: "end", hideable: true }
  ]`,
      `rows: model.page.rows`,
      `rowId: (person) => person.id`,
      `rowLabel: (person) => person.name`,
      `total: model.page.total`,
      `query: model.query`,
      `loading: ${values.on("loading") ? "true" : "model.loading"}`,
      `onQuery: (query) => Msg.Queried({ query })`,
      values.on("filters") ? `filters: [{ id: "role", label: "Role", options: [{ value: "Nurse", label: "Nurse" }, { value: "Doctor", label: "Doctor" }] }]` : "",
      values.on("selection")
        ? `selected: model.selected,
  allSelected: model.allSelected,
  onSelect: (ids, allSelected) => Msg.Selected({ ids, allSelected }),
  bulkActions: [{ id: "assign", label: "Assign a course" }, { id: "remove", label: "Remove", destructive: true }],
  onBulkAction: (action, ids, allSelected) => Msg.Acted({ action, ids, allSelected })`
        : "",
      values.on("columns") ? `hidden: model.hidden,
  onHidden: (ids) => Msg.Hid({ ids })` : "",
      values.on("exportable") ? `onExport: () => Msg.Exported()` : ""
    ].filter((line) => line !== "")
    return `DataTable(h, {
  ${lines.join(",\n  ")}
})`
  }
})
