import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Checkbox } from "effect/ui/kit"
import { CheckboxIndicator, CheckboxLabel, CheckboxRoot } from "#ui/checkbox"
import { options, playground } from "../playground.ts"

// Short names, so the three fit the controls column side by side.
const states = ["unticked", "ticked", "mixed"] as const

const Message = UiSchema.TaggedEnum({ Toggled: { checked: Schema.Boolean } })

// The box keeps its own state, so a press ticks it; the State control
// starts it again from the state picked there (the preview's key changes).
const Preview = Html.component({
  name: "PlaygroundCheckboxPreview",
  props: Schema.Struct({ state: Schema.Literals(states), disabled: Schema.Boolean, readOnly: Schema.Boolean, label: Schema.String }),
  model: Schema.Struct({ checked: Schema.Boolean, indeterminate: Schema.Boolean }),
  message: Message
}).make({
  init: ({ props }) => ({ checked: props.state === "ticked", indeterminate: props.state === "mixed" }),
  update: { Toggled: (_, { checked }) => ({ checked, indeterminate: false }) },
  view: (h, model) =>
    Checkbox(h, {
      key: "checkbox-playground",
      props: { checked: model.checked, indeterminate: model.indeterminate, disabled: h.props.disabled, readOnly: h.props.readOnly },
      onEmit: { Toggled: ({ checked }) => Message.Toggled({ checked }) },
      view: (checkbox) => CheckboxLabel(h).children(CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)), h.props.label)
    })
})

export default playground({
  name: "checkbox",
  controls: [
    { kind: "choice", name: "state", label: "State", options: states, initial: "ticked" },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "toggle", name: "readOnly", label: "Read-only", initial: false },
    { kind: "text", name: "label", label: "Label", initial: "Email me about product updates" }
  ],
  render: (h, values) => {
    const state = states.find((each) => each === values.text("state")) ?? "ticked"
    return Preview(h, {
      key: `checkbox-playground-preview-${state}`,
      props: { state, disabled: values.on("disabled"), readOnly: values.on("readOnly"), label: values.text("label") }
    })
  },
  code: (values) => {
    const flags = options({
      indeterminate: values.text("state") === "mixed",
      disabled: values.on("disabled"),
      readOnly: values.on("readOnly")
    })
    return `// In the model: \`checked: Schema.Boolean\`${values.text("state") === "mixed" ? ", `mixed: Schema.Boolean`" : ""}.
Checkbox(h, {
  props: { checked: model.checked${
      flags === "" ? "" : `, ${flags.slice(2, -2).replace("indeterminate: true", "indeterminate: model.mixed")}`
    } },
  onEmit: { Toggled: ({ checked }) => Msg.Toggled({ checked }) },
  view: (checkbox) =>
    CheckboxLabel(h).children(
      CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)),
      ${JSON.stringify(values.text("label"))}
    )
})`
  }
})
