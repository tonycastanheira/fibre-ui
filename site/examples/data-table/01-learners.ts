import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Badge } from "#ui/badge"
import { type Column, DataTable, TableQuery } from "#ui/data-table"

export const meta = {
  title: "Learners, from a server",
  about:
    "A fake server answers each query after 400ms, so the rows dim while a page loads. Search, sort, filter by status, select a page and then every match, and remove rows after a confirm."
}

type Learner = { readonly id: string; readonly name: string; readonly ward: string; readonly status: string; readonly score: number }

const first = ["Ana", "Ben", "Chloe", "Dev", "Ewa", "Femi", "Grace", "Hugo", "Isla", "Jun", "Kofi", "Lena"]
const last = ["Adams", "Bello", "Costa", "Doyle", "Evans", "Fraser", "Gill", "Hart", "Iqbal", "Jones"]
const wards = ["Cardiology", "Maternity", "Oncology", "Paediatrics", "Renal"]
const statuses = ["Not started", "In progress", "Completed"]

const learners: ReadonlyArray<Learner> = Array.from({ length: 240 }, (_, index) => ({
  id: `l${index + 1}`,
  name: `${first[index % first.length]} ${last[(index * 7) % last.length]}`,
  ward: wards[(index * 3) % wards.length] ?? "",
  status: statuses[(index * 5) % statuses.length] ?? "",
  score: (index * 37) % 101
}))

// What the server does with a query: search, filter, sort, then cut out the page.
const answer = (query: TableQuery) => {
  const chosen = query.filters["status"] ?? []
  const matching = learners
    .filter((learner) => learner.name.toLowerCase().includes(query.search.trim().toLowerCase()))
    .filter((learner) => chosen.length === 0 || chosen.includes(learner.status))
  const sort = query.sort
  const sorted = sort === undefined ? matching : [...matching].sort((a, b) => {
    const order = sort.column === "score" ? a.score - b.score : a.name.localeCompare(b.name)
    return sort.direction === "ascending" ? order : -order
  })
  return { rows: sorted.slice((query.page - 1) * query.pageSize, query.page * query.pageSize), total: matching.length }
}

// A cell can hold an element, such as a badge whose words say the status.
const columns = <Msg>(h: Html.H<Msg>): ReadonlyArray<Column<Learner, Msg>> => [
  { id: "name", header: "Name", cell: (learner) => learner.name, sortable: true },
  { id: "ward", header: "Ward", cell: (learner) => learner.ward, hideable: true },
  {
    id: "status",
    header: "Status",
    cell: (learner) => Badge(h, { variant: learner.status === "Completed" ? "success" : "secondary" }).children(learner.status),
    hideable: true
  },
  { id: "score", header: "Score", cell: (learner) => `${learner.score}%`, sortable: true, align: "end", width: "6rem" }
]

const Message = UiSchema.TaggedEnum({
  Queried: { query: TableQuery },
  Loaded: { query: TableQuery },
  Selected: { ids: Schema.Array(Schema.String), all: Schema.Boolean },
  Hid: { ids: Schema.Array(Schema.String) },
  Acted: { action: Schema.String, count: Schema.Number }
})

// Stands in for the request: the answer comes back 400ms later. `switch` drops an older request.
const Fetch = Command.make("ExampleDataTableFetch", { args: { query: TableQuery }, mode: "switch" }, ({ query }) =>
  Effect.sleep("400 millis").pipe(Effect.as(Message.Loaded({ query }))))

const start: TableQuery = { search: "", filters: {}, page: 1, pageSize: 25 }

const Demo = Html.component({
  name: "ExampleDataTableLearners",
  model: Schema.Struct({
    query: TableQuery,
    shown: TableQuery,
    loading: Schema.Boolean,
    selected: Schema.Array(Schema.String),
    all: Schema.Boolean,
    hidden: Schema.Array(Schema.String),
    done: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ query: start, shown: start, loading: false, selected: [], all: false, hidden: [], done: "" }),
  update: {
    // A new search or filter starts the selection again; a new page or sort keeps it.
    Queried: ($, { query }) => {
      const narrowed = query.search !== $.model.query.search || JSON.stringify(query.filters) !== JSON.stringify($.model.query.filters)
      return $.set({ ...$.model, query, loading: true, ...(narrowed ? { selected: [], all: false } : {}) }).run(Fetch.make({ query }))
    },
    Loaded: ($, { query }) => ({ ...$.model, shown: query, loading: false }),
    Selected: ($, { all, ids }) => ({ ...$.model, selected: ids, all }),
    Hid: ($, { ids }) => ({ ...$.model, hidden: ids }),
    Acted: ($, { action, count }) => ({ ...$.model, selected: [], all: false, done: `${action}: ${count} learners.` })
  },
  view: (h, model) => {
    const page = answer(model.shown)
    const count = model.all ? page.total : model.selected.length
    return h.div.class("grid w-full gap-3").children(
      DataTable(h, {
        id: "example-learners",
        label: "Learners",
        columns: columns(h),
        rows: page.rows,
        rowId: (learner) => learner.id,
        rowLabel: (learner) => learner.name,
        total: page.total,
        query: model.query,
        loading: model.loading,
        onQuery: (query) => Message.Queried({ query }),
        filters: [{ id: "status", label: "Status", options: statuses.map((status) => ({ value: status, label: status })) }],
        selected: model.selected,
        allSelected: model.all,
        onSelect: (ids, all) => Message.Selected({ ids, all }),
        bulkActions: [{ id: "remind", label: "Send a reminder" }, { id: "remove", label: "Remove", destructive: true }],
        onBulkAction: (action) => Message.Acted({ action: action === "remove" ? "Removed" : "Reminded", count }),
        hidden: model.hidden,
        onHidden: (ids) => Message.Hid({ ids }),
        class: "max-h-96"
      }),
      h.p.class("m-0 min-h-5 text-[13px] text-muted-foreground").attr("role", "status").children(model.done)
    )
  }
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "data-table-learners" })
