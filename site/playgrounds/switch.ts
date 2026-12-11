import { Switch, SwitchLabel, type SwitchSize } from "#ui/switch"
import { options, playground } from "../playground.ts"

const sizes: ReadonlyArray<SwitchSize> = ["sm", "default", "lg"]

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
    SwitchLabel(h).children(
      Switch(h, {
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        props: { checked: values.on("checked"), disabled: values.on("disabled"), readOnly: values.on("readOnly") }
      }),
      values.text("label")
    ),
  code: (values) => {
    const size = options({ size: values.text("size") }, { size: "default" })
    const flags = options({ disabled: values.on("disabled"), readOnly: values.on("readOnly") })
    return `SwitchLabel(h).children(
  Switch(h, {
    ${size === "" ? "" : `${size.slice(2, -2)},\n    `}props: { checked: ${values.on("checked")}${flags === "" ? "" : `, ${flags.slice(2, -2)}`} },
    onToggle: ({ checked }) => Msg.Toggled({ checked })
  }),
  ${JSON.stringify(values.text("label"))}
)`
  }
})
