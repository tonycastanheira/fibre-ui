import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Toolbar } from "effect/ui/kit"
import { Eraser, MousePointer2, Pen, Type, Undo2 } from "lucide"
import { Icon } from "#ui/icon"
import { ToolbarButton, ToolbarRoot, ToolbarSeparator } from "#ui/toolbar"

export const meta = { title: "Vertical", about: "With the kit's `orientation: \"vertical\"` the toolbar is a column, moved through with Up and Down, as for drawing tools. The picked tool carries `aria-pressed`." }

const tools = [
  { value: "select", label: "Select", icon: MousePointer2 },
  { value: "pen", label: "Pen", icon: Pen },
  { value: "text", label: "Text", icon: Type },
  { value: "erase", label: "Eraser", icon: Eraser }
]

const Message = UiSchema.TaggedEnum({ Picked: { tool: Schema.String } })

const Demo = Html.component({ name: "ExampleToolbarVertical", model: Schema.Struct({ tool: Schema.String }), message: Message }).make({
  init: () => ({ tool: "select" }),
  update: { Picked: (_, { tool }) => ({ tool }) },
  view: (h, model) =>
    Toolbar(h, {
      key: "example-toolbar-vertical",
      props: { orientation: "vertical", items: [...tools.map(({ value }) => ({ value })), { value: "undo" }] },
      view: (toolbar) =>
        ToolbarRoot(h, toolbar, { label: "Drawing tools" }).children(
          ...tools.map((tool) =>
            ToolbarButton(h, toolbar, { value: tool.value, label: tool.label })
              .attrs({ "aria-pressed": tool.value === model.tool ? "true" : "false", "data-pressed": tool.value === model.tool ? "" : undefined })
              .on("click", Message.Picked({ tool: tool.value }))
              .children(Icon(h, { icon: tool.icon }))
          ),
          ToolbarSeparator(h, toolbar),
          ToolbarButton(h, toolbar, { value: "undo", label: "Undo" }).children(Icon(h, { icon: Undo2 }))
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "toolbar-vertical" })
