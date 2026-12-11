import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Toolbar } from "effect/ui/kit"
import { TextAlignCenter, TextAlignEnd, TextAlignStart } from "lucide"
import { Icon } from "#ui/icon"
import { ToolbarButton, ToolbarGroup, ToolbarRoot } from "#ui/toolbar"

export const meta = { title: "Icon buttons, one pressed", about: "Icon buttons named by `label`; the picked one carries `aria-pressed` and `data-pressed`." }

const alignments = [
  { value: "left", label: "Align left", icon: TextAlignStart },
  { value: "center", label: "Align centre", icon: TextAlignCenter },
  { value: "right", label: "Align right", icon: TextAlignEnd }
]

const Message = UiSchema.TaggedEnum({ Aligned: { value: Schema.String } })

const Demo = Html.component({ name: "ExampleToolbarAlignment", model: Schema.Struct({ align: Schema.String }), message: Message }).make({
  init: () => ({ align: "left" }),
  update: { Aligned: (_, { value }) => ({ align: value }) },
  view: (h, model) =>
    Toolbar(h, {
      key: "example-toolbar-alignment",
      props: { items: alignments.map(({ value }) => ({ value, group: "align" })), groups: [{ value: "align" }] },
      view: (toolbar) =>
        ToolbarRoot(h, toolbar, { label: "Paragraph" }).children(
          ToolbarGroup(h, toolbar, { value: "align", label: "Alignment" }).children(
            ...alignments.map((alignment) =>
              ToolbarButton(h, toolbar, { value: alignment.value, label: alignment.label })
                .attrs({ "aria-pressed": alignment.value === model.align ? "true" : "false", "data-pressed": alignment.value === model.align ? "" : undefined })
                .on("click", Message.Aligned({ value: alignment.value }))
                .children(
                  Icon(h, { icon: alignment.icon })
                )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "toolbar-alignment" })
