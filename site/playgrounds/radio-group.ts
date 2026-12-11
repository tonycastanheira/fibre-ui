import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RadioGroup } from "effect/ui/kit"
import { RadioGroupIndicator, RadioGroupLabel, RadioGroupLegend, RadioGroupRadio, RadioGroupRoot } from "#ui/radio-group"
import { options, playground } from "../playground.ts"

const orientations = ["vertical", "horizontal"] as const
const sizes = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" }
] as const

const Message = UiSchema.TaggedEnum({ Picked: { value: Schema.String } })

// The picked size lives here, so a press or an arrow key picks a radio.
const Preview = Html.component({
  name: "PlaygroundRadioGroupPreview",
  props: Schema.Struct({
    orientation: Schema.Literals(orientations),
    disabled: Schema.Boolean,
    readOnly: Schema.Boolean,
    invalid: Schema.Boolean,
    legend: Schema.String
  }),
  model: Schema.Struct({ size: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ size: "medium" }),
  update: { Picked: (_, { value }) => ({ size: value }) },
  view: (h, model) =>
    h.div.class("grid gap-2.5").children(
      RadioGroupLegend(h).attr("id", "radio-group-playground-legend").children(h.props.legend),
      RadioGroup(h, {
        key: "radio-group-playground",
        props: {
          value: model.size,
          items: sizes.map(({ value }) => ({ value })),
          disabled: h.props.disabled,
          readOnly: h.props.readOnly,
          invalid: h.props.invalid
        },
        onEmit: { Picked: ({ value }) => Message.Picked({ value }) },
        view: (group) =>
          RadioGroupRoot(h, group, { orientation: h.props.orientation })
            .attr("aria-labelledby", "radio-group-playground-legend")
            .children(
              ...sizes.map((size) =>
                RadioGroupLabel(h).key(size.value).children(
                  RadioGroupRadio(h, group, { value: size.value }).children(RadioGroupIndicator(h, group, { value: size.value })),
                  size.label
                )
              )
            )
      })
    )
})

export default playground({
  name: "radio-group",
  controls: [
    { kind: "choice", name: "orientation", label: "Orientation", options: orientations, initial: "vertical" },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "toggle", name: "readOnly", label: "Read-only", initial: false },
    { kind: "toggle", name: "invalid", label: "Invalid", initial: false },
    { kind: "text", name: "legend", label: "Legend", initial: "Dressing size" }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "radio-group-playground-preview",
      props: {
        orientation: orientations.find((each) => each === values.text("orientation")) ?? "vertical",
        disabled: values.on("disabled"),
        readOnly: values.on("readOnly"),
        invalid: values.on("invalid"),
        legend: values.text("legend")
      }
    }),
  code: (values) => {
    const root = options({ orientation: values.text("orientation") }, { orientation: "vertical" })
    const flags = options({ disabled: values.on("disabled"), readOnly: values.on("readOnly"), invalid: values.on("invalid") })
    return `const sizes = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" }
]

h.div.class("grid gap-2.5").children(
  RadioGroupLegend(h).attr("id", "size-legend").children(${JSON.stringify(values.text("legend"))}),
  RadioGroup(h, {
    props: { value: model.size, items: sizes.map(({ value }) => ({ value }))${flags === "" ? "" : `, ${flags.slice(2, -2)}`} },
    onEmit: { Picked: ({ value }) => Msg.PickedSize({ value }) },
    view: (group) =>
      RadioGroupRoot(h, group${root === "" ? "" : `, ${root}`}).attr("aria-labelledby", "size-legend").children(
        ...sizes.map((size) =>
          RadioGroupLabel(h).key(size.value).children(
            RadioGroupRadio(h, group, { value: size.value }).children(RadioGroupIndicator(h, group, { value: size.value })),
            size.label
          )
        )
      )
  })
)`
  }
})
