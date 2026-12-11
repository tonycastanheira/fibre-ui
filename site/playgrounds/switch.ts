import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Switch, SwitchLabel, type SwitchSize } from "#ui/switch"
import { options, playground } from "../playground.ts"

const sizes = ["sm", "default", "lg"] as const satisfies ReadonlyArray<SwitchSize>

const Message = UiSchema.TaggedEnum({ Toggled: { checked: Schema.Boolean } })

// The switch keeps its own state, so a press flips it; the On control starts
// it again from the value set there (the preview's key changes).
const Preview = Html.component({
  name: "PlaygroundSwitchPreview",
  props: Schema.Struct({
    size: Schema.Literals(sizes),
    checked: Schema.Boolean,
    disabled: Schema.Boolean,
    readOnly: Schema.Boolean,
    label: Schema.String
  }),
  model: Schema.Struct({ checked: Schema.Boolean }),
  message: Message
}).make({
  init: ({ props }) => ({ checked: props.checked }),
  update: { Toggled: (_, { checked }) => ({ checked }) },
  view: (h, model) =>
    SwitchLabel(h).children(
      Switch(h, {
        size: h.props.size,
        props: { checked: model.checked, disabled: h.props.disabled, readOnly: h.props.readOnly },
        onToggle: ({ checked }) => Message.Toggled({ checked })
      }),
      h.props.label
    )
})

export default playground({
  name: "switch",
  controls: [
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "toggle", name: "checked", label: "On", initial: true },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "toggle", name: "readOnly", label: "Read-only", initial: false },
    { kind: "text", name: "label", label: "Label", initial: "Airplane mode" }
  ],
  render: (h, values) =>
    Preview(h, {
      key: `switch-playground-preview-${values.on("checked") ? "on" : "off"}`,
      props: {
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        checked: values.on("checked"),
        disabled: values.on("disabled"),
        readOnly: values.on("readOnly"),
        label: values.text("label")
      }
    }),
  code: (values) => {
    const size = options({ size: values.text("size") }, { size: "default" })
    const flags = options({ disabled: values.on("disabled"), readOnly: values.on("readOnly") })
    return `// In the model: \`airplane: Schema.Boolean\`, ${values.on("checked")} to start.
SwitchLabel(h).children(
  Switch(h, {
    ${size === "" ? "" : `${size.slice(2, -2)},\n    `}props: { checked: model.airplane${flags === "" ? "" : `, ${flags.slice(2, -2)}`} },
    onToggle: ({ checked }) => Msg.Toggled({ checked })
  }),
  ${JSON.stringify(values.text("label"))}
)`
  }
})
