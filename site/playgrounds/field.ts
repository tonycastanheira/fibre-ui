import { Field } from "effect/ui/kit"
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { Input } from "#ui/input"
import { options, playground } from "../playground.ts"

export default playground({
  name: "field",
  controls: [
    { kind: "text", name: "label", label: "Label", initial: "Ward name" },
    { kind: "toggle", name: "described", label: "Hint", initial: true },
    { kind: "toggle", name: "invalid", label: "Invalid", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false }
  ],
  render: (h, values) =>
    h.div.class("w-full max-w-72").children(
      Field(h, {
        key: "playground-field-preview",
        props: { invalid: values.on("invalid"), described: values.on("described"), disabled: values.on("disabled") },
        view: (field) =>
          FieldRoot(h, field).children(
            FieldLabel(h, field).children(values.text("label")),
            Input(h, { element: field.control(h.input), props: { value: values.on("invalid") ? "" : "Cedar" } }),
            values.on("described") ? FieldDescription(h, field).children("Shown on the rota and the handover sheet.") : null,
            FieldError(h, field)?.children("Enter a ward name.")
          )
      })
    ),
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
