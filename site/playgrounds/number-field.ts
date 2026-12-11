import { Field, NumberField } from "effect/ui/kit"
import { FieldError, FieldLabel } from "#ui/field"
import {
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldRoot,
  NumberFieldSteppers,
  type NumberFieldVariant
} from "#ui/number-field"
import { playground } from "../playground.ts"

const variants: ReadonlyArray<NumberFieldVariant> = ["default", "stacked"]

export default playground({
  name: "number-field",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "default" },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "toggle", name: "readOnly", label: "Read-only", initial: false },
    { kind: "toggle", name: "invalid", label: "Invalid", initial: false },
    { kind: "text", name: "label", label: "Label", initial: "Beds available" }
  ],
  render: (h, values) =>
    Field(h, {
      key: "number-field-playground",
      props: { invalid: values.on("invalid"), disabled: values.on("disabled") },
      view: (field) =>
        NumberField(h, {
          props: { value: 12, min: 0, max: 40, locale: "en-GB", disabled: field.disabled, readOnly: values.on("readOnly") },
          view: (numberField) =>
            NumberFieldRoot(h, numberField, { element: field.root(h.div) }).children(
              FieldLabel(h, field).children(values.text("label")),
              values.text("variant") === "stacked"
                ? NumberFieldGroup(h, numberField, { variant: "stacked" }).children(
                  NumberFieldInput(h, numberField, { element: field.control(h.input) }),
                  NumberFieldSteppers(h, numberField)
                )
                : NumberFieldGroup(h, numberField).children(
                  NumberFieldDecrement(h, numberField),
                  NumberFieldInput(h, numberField, { element: field.control(h.input) }),
                  NumberFieldIncrement(h, numberField)
                ),
              FieldError(h, field)?.children("Enter a number from 0 to 40.")
            )
        })
    }),
  code: (values) => {
    const field = [values.on("invalid") ? "invalid: model.invalid" : "", values.on("disabled") ? "disabled: true" : ""]
      .filter((part) => part !== "").join(", ")
    const group = values.text("variant") === "stacked"
      ? `NumberFieldGroup(h, numberField, { variant: "stacked" }).children(
            NumberFieldInput(h, numberField, { element: field.control(h.input) }),
            NumberFieldSteppers(h, numberField)
          )`
      : `NumberFieldGroup(h, numberField).children(
            NumberFieldDecrement(h, numberField),
            NumberFieldInput(h, numberField, { element: field.control(h.input) }),
            NumberFieldIncrement(h, numberField)
          )`
    return `Field(h, {
  ${field === "" ? "" : `props: { ${field} },\n  `}view: (field) =>
    NumberField(h, {
      props: { value: model.beds, min: 0, max: 40, disabled: field.disabled${values.on("readOnly") ? ", readOnly: true" : ""} },
      onEmit: {
        Updated: ({ value }) => Msg.UpdatedBeds({ value }),
        Committed: () => undefined
      },
      view: (numberField) =>
        NumberFieldRoot(h, numberField, { element: field.root(h.div) }).children(
          FieldLabel(h, field).children(${JSON.stringify(values.text("label"))}),
          ${group}${values.on("invalid") ? `,\n          FieldError(h, field)?.children("Enter a number from 0 to 40.")` : ""}
        )
    })
})`
  }
})
