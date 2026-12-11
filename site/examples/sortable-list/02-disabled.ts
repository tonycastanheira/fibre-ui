import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { SortableList } from "#ui/sortable-list"

export const meta = { title: "Disabled", about: "`disabled` fades the list and stops every row from moving, such as while a new order saves." }

const Message = UiSchema.TaggedEnum({ Reordered: { from: Schema.Number, to: Schema.Number } })

const Demo = Html.component({ name: "ExampleSortableListDisabled", model: Schema.Struct({}), message: Message }).make({
  init: () => ({}),
  update: { Reordered: ($) => $.model },
  view: (h) =>
    SortableList(h, {
      key: "sortable-list-disabled",
      label: "Agenda",
      disabled: true,
      class: "w-full max-w-sm",
      rows: [
        { id: "minutes", label: "Last meeting's minutes" },
        { id: "rota", label: "Holiday rota" },
        { id: "audit", label: "Hand hygiene audit" }
      ],
      onReorder: (move) => Message.Reordered(move)
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "sortable-list-disabled" })
