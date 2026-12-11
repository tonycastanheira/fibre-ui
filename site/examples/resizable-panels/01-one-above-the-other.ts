import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ResizablePanels } from "#ui/resizable-panels"

export const meta = { title: "One above the other", about: "`orientation: \"vertical\"` puts the bar across. Up and Down move it." }

const Message = UiSchema.TaggedEnum({ Resized: { size: Schema.Number } })

const Demo = Html.component({ name: "ExampleResizablePanelsVertical", model: Schema.Struct({ size: Schema.Number }), message: Message }).make({
  init: () => ({ size: 65 }),
  update: { Resized: (_, { size }) => ({ size }) },
  view: (h, model) =>
    h.div.class("h-64 w-full max-w-xl overflow-hidden rounded-md border text-[13px]").children(
      ResizablePanels(h, {
        key: "resizable-panels-vertical",
        label: "Resize the preview",
        orientation: "vertical",
        size: model.size,
        onResize: (size) => Message.Resized({ size }),
        first: h.div.class("p-4").children("Discharge letter"),
        second: h.div.class("h-full bg-muted/40 p-4 text-muted-foreground").children("Preview")
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "resizable-panels-vertical" })
