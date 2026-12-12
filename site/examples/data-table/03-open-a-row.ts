import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "#ui/button"
import { type Column, DataTable, TableQuery } from "#ui/data-table"

export const meta = {
  title: "Open a row, with a link and a button in it",
  about:
    "`onRowOpen` opens a row on a click in a cell or Enter on the row. The name's link and the Remind button are their own: a click or a key on them does what they do and doesn't open the row."
}

type Learner = { readonly id: string; readonly name: string; readonly ward: string }

const learners: ReadonlyArray<Learner> = [
  { id: "l1", name: "Ana Costa", ward: "Cardiology" },
  { id: "l2", name: "Ben Doyle", ward: "Maternity" },
  { id: "l3", name: "Chloe Evans", ward: "Oncology" },
  { id: "l4", name: "Dev Fraser", ward: "Renal" }
]

const Message = UiSchema.TaggedEnum({
  Queried: { query: TableQuery },
  Opened: { id: Schema.String },
  Reminded: { id: Schema.String }
})

const name = (id: string) => learners.find((learner) => learner.id === id)?.name ?? id

const Demo = Html.component({
  name: "ExampleDataTableOpenARow",
  model: Schema.Struct({ query: TableQuery, said: Schema.String }),
  message: Message
}).make({
  init: () => ({ query: { search: "", filters: {}, page: 1, pageSize: 25 }, said: "" }),
  update: {
    Queried: ($, { query }) => ({ ...$.model, query }),
    Opened: ($, { id }) => ({ ...$.model, said: `Opened ${name(id)}` }),
    Reminded: ($, { id }) => ({ ...$.model, said: `Reminded ${name(id)}` })
  },
  view: (h, model) => {
    const columns: ReadonlyArray<Column<Learner, typeof Message.Type>> = [
      { id: "name", header: "Name", cell: (learner) => h.a.class("underline").attr("href", `#learner-${learner.id}`).children(learner.name) },
      { id: "ward", header: "Ward", cell: (learner) => learner.ward },
      {
        id: "remind",
        header: "Reminder",
        cell: (learner) => Button(h, { variant: "outline", size: "sm", onPress: Message.Reminded({ id: learner.id }) }).children("Remind"),
        align: "end"
      }
    ]
    return h.div.class("grid w-full gap-3").children(
      DataTable(h, {
        id: "example-open-a-row",
        label: "Learners to open",
        columns,
        rows: learners,
        rowId: (learner) => learner.id,
        rowLabel: (learner) => learner.name,
        total: learners.length,
        query: model.query,
        loading: false,
        onQuery: (query) => Message.Queried({ query }),
        onRowOpen: (id) => Message.Opened({ id })
      }),
      h.p.class("m-0 min-h-5 text-[13px] text-muted-foreground").attrs({ role: "status", "data-example-said": "" }).children(model.said)
    )
  }
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "data-table-open-a-row" })
