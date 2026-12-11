import { Toggle, type ToggleSize, type ToggleVariant } from "#ui/toggle"
import { options, playground } from "../playground.ts"

const variants: ReadonlyArray<ToggleVariant> = ["default", "outline"]
const sizes: ReadonlyArray<ToggleSize> = ["sm", "default", "lg"]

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
    Toggle(h, {
      variant: variants.find((each) => each === values.text("variant")) ?? "default",
      size: sizes.find((each) => each === values.text("size")) ?? "default",
      props: { pressed: values.on("pressed"), disabled: values.on("disabled") }
    }).children(values.text("label")),
  code: (values) => {
    const given = options({ variant: values.text("variant"), size: values.text("size") }, { variant: "default", size: "default" })
    const props = values.on("disabled") ? "{ pressed: model.pinned, disabled: true }" : "{ pressed: model.pinned }"
    const all = [given.slice(2, -2), `props: ${props}`].filter((part) => part !== "").join(", ")
    return `Toggle(h, {\n  ${all},\n  onToggle: ({ pressed }) => Msg.PinToggled({ pressed })\n}).children(${JSON.stringify(values.text("label"))})`
  }
})
