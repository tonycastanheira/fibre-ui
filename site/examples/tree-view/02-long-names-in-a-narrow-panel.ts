import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TreeView } from "#ui/tree-view"

export const meta = { title: "Long names in a narrow panel", about: "Labels that don't fit end in an ellipsis; each node is still named in full for a screen reader." }

const nodes = [
  { id: "policies", label: "Policies and procedures" },
  { id: "infection", label: "Infection prevention and control", parent: "policies" },
  { id: "hands", label: "Hand hygiene audit checklist, revised edition.docx", parent: "infection" },
  { id: "isolation", label: "Isolation room cleaning schedule.xlsx", parent: "infection" },
  { id: "medicines", label: "Medicines management", parent: "policies" }
]

const Message = UiSchema.TaggedEnum({ Toggled: { id: Schema.String, expanded: Schema.Boolean }, Selected: { id: Schema.String } })

const Demo = Html.component({
  name: "ExampleTreeViewNarrow",
  model: Schema.Struct({ expanded: Schema.Array(Schema.String), selected: Schema.String }),
  message: Message
}).make({
  init: () => ({ expanded: ["policies", "infection"], selected: "hands" }),
  update: {
    Toggled: ($, { expanded, id }) => ({ ...$.model, expanded: expanded ? [...$.model.expanded, id] : $.model.expanded.filter((each) => each !== id) }),
    Selected: ($, { id }) => ({ ...$.model, selected: id })
  },
  view: (h, model) =>
    h.div.class("w-52 rounded-md border p-1.5").children(
      TreeView(h, {
        key: "tree-view-narrow",
        props: { id: "tree-view-narrow", label: "Documents", nodes, expanded: model.expanded, selected: model.selected },
        onEmit: { Toggled: (event) => Message.Toggled(event), Selected: ({ id }) => Message.Selected({ id }) }
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "tree-view-narrow" })
