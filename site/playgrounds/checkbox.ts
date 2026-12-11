import { Checkbox } from "effect/ui/kit"
import { CheckboxIndicator, CheckboxLabel, CheckboxRoot } from "#ui/checkbox"
import { options, playground } from "../playground.ts"

const states = ["unchecked", "checked", "indeterminate"] as const

export default playground({
  name: "checkbox",
  controls: [
    { kind: "choice", name: "state", label: "State", options: states, initial: "checked" },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "toggle", name: "readOnly", label: "Read-only", initial: false },
    { kind: "text", name: "label", label: "Label", initial: "Email me about product updates" }
  ],
  render: (h, values) =>
    Checkbox(h, {
      key: "checkbox-playground",
      props: {
        checked: values.text("state") === "checked",
        indeterminate: values.text("state") === "indeterminate",
        disabled: values.on("disabled"),
        readOnly: values.on("readOnly")
      },
      view: (checkbox) =>
        CheckboxLabel(h).children(CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)), values.text("label"))
    }),
  code: (values) => {
    const props = options({
      checked: values.text("state") === "checked",
      indeterminate: values.text("state") === "indeterminate",
      disabled: values.on("disabled"),
      readOnly: values.on("readOnly")
    })
    return `Checkbox(h, {
  props: ${props === "" ? "{ checked: false }" : props},
  onEmit: { Toggled: ({ checked }) => Msg.Toggled({ checked }) },
  view: (checkbox) =>
    CheckboxLabel(h).children(
      CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)),
      ${JSON.stringify(values.text("label"))}
    )
})`
  }
})
