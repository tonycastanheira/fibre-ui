import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, TimeField, TimeOfDay, type TimeFieldProps } from "effect/ui/kit"
import { FieldLabel, FieldRoot } from "#ui/field"
import { TimeFieldInput, type TimeFieldSize } from "#ui/time-field"
import { options, playground } from "../playground.ts"

const sizes: ReadonlyArray<TimeFieldSize> = ["sm", "default", "lg"]
const hourCycles: ReadonlyArray<NonNullable<TimeFieldProps["hourCycle"]>> = ["h12", "h23"]

const Message = UiSchema.TaggedEnum({ Committed: { time: Schema.NullOr(TimeOfDay) } })

const Demo = Html.component({
  name: "PlaygroundTimeField",
  props: Schema.Struct({
    size: Schema.Literals(["sm", "default", "lg"]),
    hourCycle: Schema.Literals(["h12", "h23"]),
    seconds: Schema.Boolean,
    label: Schema.String,
    readOnly: Schema.Boolean,
    disabled: Schema.Boolean
  }),
  model: Schema.Struct({ time: Schema.NullOr(TimeOfDay) }),
  message: Message
}).make({
  init: () => ({ time: TimeOfDay.make("19:30") }),
  update: { Committed: ($, { time }) => $.evolve({ time }) },
  view: (h, model) =>
    Field(h, {
      props: { disabled: h.props.disabled },
      view: (field) =>
        TimeField(h, {
          props: {
            value: model.time,
            hourCycle: h.props.hourCycle,
            seconds: h.props.seconds,
            readOnly: h.props.readOnly,
            disabled: h.props.disabled
          },
          onEmit: { Committed: ({ time }) => Message.Committed({ time }) },
          view: (timeField) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children(h.props.label),
              TimeFieldInput(h, timeField, { size: h.props.size, element: field.control(h.input) })
            )
        })
    })
})

export default playground({
  name: "time-field",
  controls: [
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "choice", name: "hourCycle", label: "Clock", options: hourCycles, initial: "h23" },
    { kind: "toggle", name: "seconds", label: "Seconds", initial: false },
    { kind: "toggle", name: "readOnly", label: "Read-only", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "label", label: "Label", initial: "Shift starts" }
  ],
  render: (h, values) =>
    Demo(h, {
      key: "playground-time-field",
      props: {
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        hourCycle: hourCycles.find((each) => each === values.text("hourCycle")) ?? "h23",
        seconds: values.on("seconds"),
        label: values.text("label"),
        readOnly: values.on("readOnly"),
        disabled: values.on("disabled")
      }
    }),
  code: (values) => {
    const props = options({
      hourCycle: values.text("hourCycle"),
      seconds: values.on("seconds"),
      readOnly: values.on("readOnly"),
      disabled: values.on("disabled")
    })
    const size = values.text("size") === "default" ? "" : `size: ${JSON.stringify(values.text("size"))}, `
    return `Field(h, {${values.on("disabled") ? `
  props: { disabled: true },` : ""}
  view: (field) =>
    TimeField(h, {
      props: { value: model.time, ${props.slice(2, -2)} },
      onEmit: { Committed: ({ time }) => Msg.Committed({ time }) },
      view: (timeField) =>
        FieldRoot(h, field).children(
          FieldLabel(h, field).children(${JSON.stringify(values.text("label"))}),
          TimeFieldInput(h, timeField, { ${size}element: field.control(h.input) })
        )
    })
})`
  }
})
