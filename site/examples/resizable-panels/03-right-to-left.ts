import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ResizablePanels } from "#ui/resizable-panels"

export const meta = { title: "Right to left", about: "`dir: \"rtl\"` puts the first panel on the right; ArrowLeft makes it larger." }

const Message = UiSchema.TaggedEnum({ Resized: { size: Schema.Number } })

const Demo = Html.component({ name: "ExampleResizablePanelsRtl", model: Schema.Struct({ size: Schema.Number }), message: Message }).make({
  init: () => ({ size: 35 }),
  update: { Resized: (_, { size }) => ({ size }) },
  view: (h, model) =>
    h.div.class("h-40 w-full max-w-xl overflow-hidden rounded-md border text-[13px]").attr("lang", "ar").children(
      ResizablePanels(h, {
        key: "resizable-panels-rtl",
        label: "غيّر حجم القائمة",
        dir: "rtl",
        size: model.size,
        onResize: (size) => Message.Resized({ size }),
        first: h.div.class("p-4").children("القائمة"),
        second: h.div.class("p-4 text-muted-foreground").children("المحتوى")
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "resizable-panels-rtl" })
