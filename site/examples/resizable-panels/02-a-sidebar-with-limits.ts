import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ResizablePanels } from "#ui/resizable-panels"

export const meta = { title: "A sidebar with limits", about: "`min` and `max` keep the sidebar between 20% and 45%, and `step: 10` makes each arrow key a bigger move." }

const Message = UiSchema.TaggedEnum({ Resized: { size: Schema.Number } })

const Demo = Html.component({ name: "ExampleResizablePanelsLimits", model: Schema.Struct({ size: Schema.Number }), message: Message }).make({
  init: () => ({ size: 30 }),
  update: { Resized: (_, { size }) => ({ size }) },
  view: (h, model) =>
    h.div.class("h-48 w-full max-w-xl overflow-hidden rounded-md border text-[13px]").children(
      ResizablePanels(h, {
        key: "resizable-panels-limits",
        label: "Resize the inbox",
        min: 20,
        max: 45,
        step: 10,
        size: model.size,
        onResize: (size) => Message.Resized({ size }),
        first: h.ul.class("m-0 grid list-none gap-1 p-3").attr("aria-label", "Inbox").children(
          ...["Referral from GP", "Lab results ready", "Bed request"].map((subject) => h.li.class("truncate rounded-sm px-2 py-1 hover:bg-accent").children(subject))
        ),
        second: h.div.class("p-4 text-muted-foreground").children("Pick a message to read it.")
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "resizable-panels-limits" })
