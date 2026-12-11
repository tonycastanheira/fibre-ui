import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ColorPicker } from "#ui/color-picker"

export const meta = { title: "A colour off the swatches", about: "A `value` that isn't a swatch leaves every swatch unpicked and shows the hex beside the custom picker." }

const Message = UiSchema.TaggedEnum({ Picked: { value: Schema.String } })

const Demo = Html.component({ name: "ExampleColorPickerCustom", model: Schema.Struct({ colour: Schema.String }), message: Message }).make({
  init: () => ({ colour: "#8b5e34" }),
  update: { Picked: (_, { value }) => ({ colour: value }) },
  view: (h, model) =>
    ColorPicker(h, {
      key: "color-picker-custom",
      label: "Label colour",
      customLabel: "Any colour",
      class: "w-full max-w-64",
      value: model.colour,
      swatches: [
        { value: "#64748b", name: "Slate" },
        { value: "#0d9488", name: "Teal" },
        { value: "#ca8a04", name: "Amber" },
        { value: "#db2777", name: "Pink" }
      ],
      onPick: (value) => Message.Picked({ value })
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "color-picker-custom" })
