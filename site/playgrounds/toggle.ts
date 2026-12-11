import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Toggle, type ToggleSize, type ToggleVariant } from "#ui/toggle"
import { options, playground } from "../playground.ts"

const variants: ReadonlyArray<ToggleVariant> = ["default", "outline"]
const sizes: ReadonlyArray<ToggleSize> = ["sm", "default", "lg"]

const Message = UiSchema.TaggedEnum({ Toggled: { pressed: Schema.Boolean } })

// The preview keeps its own `pressed`, so pressing it works as the code
// says. The Pressed control sets where it starts.
const Demo = Html.component({
  name: "PlaygroundToggle",
  props: Schema.Struct({
    variant: Schema.Literals(["default", "outline"]),
    size: Schema.Literals(["sm", "default", "lg"]),
    pressed: Schema.Boolean,
    disabled: Schema.Boolean,
    label: Schema.String
  }),
  model: Schema.Struct({ pressed: Schema.Boolean }),
  message: Message
}).make({
  init: ($) => ({ pressed: $.props.pressed }),
  update: { Toggled: (_, { pressed }) => ({ pressed }) },
  view: (h, model) =>
    Toggle(h, {
      variant: h.props.variant,
      size: h.props.size,
      props: { pressed: model.pressed, disabled: h.props.disabled },
      onToggle: ({ pressed }) => Message.Toggled({ pressed })
    }).children(h.props.label)
})

export default playground({
  name: "toggle",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "outline" },
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "toggle", name: "pressed", label: "Pressed", initial: true },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "label", label: "Label", initial: "Pin to sidebar" }
  ],
  render: (h, values) =>
    Demo(h, {
      // A new key when the Pressed control changes starts the preview there.
      key: `playground-toggle-${values.on("pressed")}`,
      props: {
        variant: variants.find((each) => each === values.text("variant")) ?? "default",
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        pressed: values.on("pressed"),
        disabled: values.on("disabled"),
        label: values.text("label")
      }
    }),
  code: (values) => {
    const given = options({ variant: values.text("variant"), size: values.text("size") }, { variant: "default", size: "default" })
    const props = values.on("disabled") ? "{ pressed: model.pinned, disabled: true }" : "{ pressed: model.pinned }"
    const all = [given.slice(2, -2), `props: ${props}`].filter((part) => part !== "").join(", ")
    return `Toggle(h, {\n  ${all},\n  onToggle: ({ pressed }) => Msg.PinToggled({ pressed })\n}).children(${JSON.stringify(values.text("label"))})`
  }
})
