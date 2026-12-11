import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DateField, Field } from "effect/ui/kit"
import { DateFieldInput, type DateFieldSize } from "#ui/date-field"
import { FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { options, playground } from "../playground.ts"

const sizes: ReadonlyArray<DateFieldSize> = ["sm", "default", "lg"]

const Message = UiSchema.TaggedEnum({ Committed: { date: Schema.NullOr(Schema.DateTimeUtc) } })

const Demo = Html.component({
  name: "PlaygroundDateField",
  props: Schema.Struct({
    size: Schema.Literals(["sm", "default", "lg"]),
    label: Schema.String,
    invalid: Schema.Boolean,
    readOnly: Schema.Boolean,
    disabled: Schema.Boolean
  }),
  model: Schema.Struct({ date: Schema.NullOr(Schema.DateTimeUtc) }),
  message: Message
}).make({
  init: () => ({ date: null }),
  update: { Committed: ($, { date }) => $.evolve({ date }) },
  view: (h, model) =>
    Field(h, {
      props: { invalid: h.props.invalid, disabled: h.props.disabled },
      view: (field) =>
        DateField(h, {
          props: { value: model.date, readOnly: h.props.readOnly, disabled: h.props.disabled },
          onEmit: { Committed: ({ date }) => Message.Committed({ date }) },
          view: (dateField) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children(h.props.label),
              DateFieldInput(h, dateField, { size: h.props.size, element: field.control(h.input) }),
              FieldError(h, field)?.children(`Enter the date as ${dateField.pattern}.`)
            )
        })
    })
})

export default playground({
  name: "date-field",
  controls: [
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "toggle", name: "invalid", label: "Invalid", initial: false },
    { kind: "toggle", name: "readOnly", label: "Read-only", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "label", label: "Label", initial: "Start date" }
  ],
  render: (h, values) =>
    Demo(h, {
      key: "playground-date-field",
      props: {
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        label: values.text("label"),
        invalid: values.on("invalid"),
        readOnly: values.on("readOnly"),
        disabled: values.on("disabled")
      }
    }),
  code: (values) => {
    const fieldProps = options({ invalid: values.on("invalid"), disabled: values.on("disabled") })
    const props = options({ readOnly: values.on("readOnly"), disabled: values.on("disabled") })
    const size = values.text("size") === "default" ? "" : `size: ${JSON.stringify(values.text("size"))}, `
    return `Field(h, {${fieldProps === "" ? "" : `
  props: ${fieldProps},`}
  view: (field) =>
    DateField(h, {
      props: { value: model.date${props === "" ? "" : `, ${props.slice(2, -2)}`} },
      onEmit: { Committed: ({ date }) => Msg.Committed({ date }) },
      view: (dateField) =>
        FieldRoot(h, field).children(
          FieldLabel(h, field).children(${JSON.stringify(values.text("label"))}),
          DateFieldInput(h, dateField, { ${size}element: field.control(h.input) })${values.on("invalid") ? `,
          FieldError(h, field)?.children(\`Enter the date as \${dateField.pattern}.\`)` : ""}
        )
    })
})`
  }
})
