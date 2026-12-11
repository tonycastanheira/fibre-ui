import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ColorPicker } from "#ui/color-picker"

export const meta = { title: "With a preview", about: "Show the colour where it will be used, so the choice is made in context." }

const Message = UiSchema.TaggedEnum({ Picked: { value: Schema.String } })

const Demo = Html.component({ name: "ExampleColorPickerPreview", model: Schema.Struct({ colour: Schema.String }), message: Message }).make({
  init: () => ({ colour: "#2563eb" }),
  update: { Picked: (_, { value }) => ({ colour: value }) },
  view: (h, model) =>
    h.div.class("grid w-full max-w-64 gap-4 text-[13px]").children(
      h.div.class("flex items-center gap-2 rounded-lg border p-3").children(
        h.span.class("size-3 rounded-full").style({ background: model.colour }).attr("aria-hidden", "true"),
        h.span.class("font-medium").children("Night shift")
      ),
      ColorPicker(h, {
        key: "color-picker-preview",
        label: "Calendar colour",
        value: model.colour,
        swatches: [
          { value: "#2563eb", name: "Blue" },
          { value: "#16a34a", name: "Green" },
          { value: "#ea580c", name: "Orange" },
          { value: "#7c3aed", name: "Violet" }
        ],
        onPick: (value) => Message.Picked({ value })
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "color-picker-preview" })
