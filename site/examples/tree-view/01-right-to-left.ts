import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TreeView } from "#ui/tree-view"

export const meta = { title: "Right to left", about: "`dir: \"rtl\"` lays the tree out from the right, turns the arrows, and swaps what Left and Right do." }

const nodes = [
  { id: "reports", label: "التقارير" },
  { id: "2026", label: "٢٠٢٦", parent: "reports" },
  { id: "january", label: "يناير.pdf", parent: "2026" },
  { id: "february", label: "فبراير.pdf", parent: "2026" },
  { id: "notes", label: "ملاحظات.txt" }
]

const Message = UiSchema.TaggedEnum({ Toggled: { id: Schema.String, expanded: Schema.Boolean }, Selected: { id: Schema.String } })

const Demo = Html.component({
  name: "ExampleTreeViewRtl",
  model: Schema.Struct({ expanded: Schema.Array(Schema.String), selected: Schema.String }),
  message: Message
}).make({
  init: () => ({ expanded: ["reports", "2026"], selected: "january" }),
  update: {
    Toggled: ($, { expanded, id }) => ({ ...$.model, expanded: expanded ? [...$.model.expanded, id] : $.model.expanded.filter((each) => each !== id) }),
    Selected: ($, { id }) => ({ ...$.model, selected: id })
  },
  view: (h, model) =>
    h.div.class("w-full max-w-64").attr("lang", "ar").children(
      TreeView(h, {
        key: "tree-view-rtl",
        props: { id: "tree-view-rtl", label: "الملفات", dir: "rtl", nodes, expanded: model.expanded, selected: model.selected },
        onEmit: { Toggled: (event) => Message.Toggled(event), Selected: ({ id }) => Message.Selected({ id }) }
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "tree-view-rtl" })
