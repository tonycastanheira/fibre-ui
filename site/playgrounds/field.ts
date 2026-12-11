import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field } from "effect/ui/kit"
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { Input } from "#ui/input"
import { options, playground } from "../playground.ts"

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String } })

// The preview keeps its own value, so typing in it works as the code says:
// with Invalid on it starts empty, and is invalid until a name is typed.
const Demo = Html.component({
  name: "PlaygroundField",
  props: Schema.Struct({ label: Schema.String, described: Schema.Boolean, invalid: Schema.Boolean, disabled: Schema.Boolean }),
  model: Schema.Struct({ ward: Schema.String }),
  message: Message
}).make({
  init: ($) => ({ ward: $.props.invalid ? "" : "Cedar" }),
  update: { Typed: (_, { value }) => ({ ward: value }) },
  view: (h, model) =>
    h.div.class("w-full max-w-72").children(
      Field(h, {
        props: { invalid: h.props.invalid && model.ward === "", described: h.props.described, disabled: h.props.disabled },
        view: (field) =>
          FieldRoot(h, field).children(
            FieldLabel(h, field).children(h.props.label),
            Input(h, { element: field.control(h.input), props: { value: model.ward }, onUpdate: ({ value }) => Message.Typed({ value }) }),
            h.props.described ? FieldDescription(h, field).children("Shown on the rota and the handover sheet.") : null,
            FieldError(h, field)?.children("Enter a ward name.")
          )
      })
    )
})

export default playground({
  name: "field",
  controls: [
    { kind: "text", name: "label", label: "Label", initial: "Ward name" },
    { kind: "toggle", name: "described", label: "Hint", initial: true },
    { kind: "toggle", name: "invalid", label: "Invalid", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false }
  ],
  render: (h, values) =>
    Demo(h, {
      // A new key when Invalid changes starts the preview empty, or filled in.
      key: `playground-field-${values.on("invalid")}`,
      props: { label: values.text("label"), described: values.on("described"), invalid: values.on("invalid"), disabled: values.on("disabled") }
    }),
  code: (values) => {
    const props = options(
      { invalid: values.on("invalid") ? "__invalid__" : undefined, described: values.on("described"), disabled: values.on("disabled") }
    ).replace("\"__invalid__\"", "model.ward === \"\"")
    return `Field(h, {
  ${props === "" ? "" : `props: ${props},\n  `}view: (field) =>
    FieldRoot(h, field).children(
      FieldLabel(h, field).children(${JSON.stringify(values.text("label"))}),
      Input(h, {
        element: field.control(h.input),
        props: { value: model.ward },
        onUpdate: ({ value }) => Msg.WardTyped({ value })
      }),${values.on("described") ? "\n      FieldDescription(h, field).children(\"Shown on the rota and the handover sheet.\")," : ""}
      FieldError(h, field)?.children("Enter a ward name.")
    )
})`
  }
})
