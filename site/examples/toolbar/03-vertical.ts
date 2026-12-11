import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Toolbar } from "effect/ui/kit"
import { ToolbarButton, ToolbarRoot, ToolbarSeparator } from "#ui/toolbar"

export const meta = { title: "Vertical", about: "With the kit's `orientation: \"vertical\"` the toolbar is a column, moved through with Up and Down, as for drawing tools. The picked tool carries `aria-pressed`." }

const tools = [
  { value: "select", label: "Select", d: "M4 2.5l8 5.5-3.5 1 2 4-1.5.7-2-4L4 12z" },
  { value: "pen", label: "Pen", d: "M3 13l1-3.5 7-7 2.5 2.5-7 7zM9.5 4l2.5 2.5" },
  { value: "text", label: "Text", d: "M3.5 3.5h9M8 3.5v9" },
  { value: "erase", label: "Eraser", d: "M3 10.5l5.5-5.5 3.5 3.5-4 4H5zM7 13h6" }
]

const icon = <Msg>(h: Html.H<Msg>, d: string) =>
  h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
    h.path.attrs({ d, fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" })
  )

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
              .children(icon(h, tool.d))
          ),
          ToolbarSeparator(h, toolbar),
          ToolbarButton(h, toolbar, { value: "undo", label: "Undo" }).children(icon(h, "M5.5 4L3 6.5 5.5 9M3 6.5h6.5a3.5 3.5 0 0 1 0 7H7"))
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "toolbar-vertical" })
