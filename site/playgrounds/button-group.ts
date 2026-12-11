import { Button, type ButtonSize } from "#ui/button"
import { ButtonGroup, ButtonGroupSeparator, type ButtonGroupOrientation } from "#ui/button-group"
import { options, playground } from "../playground.ts"

const orientations: ReadonlyArray<ButtonGroupOrientation> = ["horizontal", "vertical"]
const looks = ["outline", "default"] as const
const sizes: ReadonlyArray<ButtonSize> = ["sm", "default", "lg"]
const labels = ["Archive", "Report", "Snooze"]

export default playground({
  name: "button-group",
  controls: [
    { kind: "choice", name: "orientation", label: "Orientation", options: orientations, initial: "horizontal" },
    { kind: "choice", name: "variant", label: "Button variant", options: looks, initial: "outline" },
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false }
  ],
  render: (h, values) => {
    const orientation = orientations.find((each) => each === values.text("orientation")) ?? "horizontal"
    const variant = looks.find((each) => each === values.text("variant")) ?? "outline"
    const size = sizes.find((each) => each === values.text("size")) ?? "default"
    const buttons = labels.map((label) =>
      Button(h, { variant, size, props: { disabled: values.on("disabled") } }).key(label).children(label)
    )
    // Filled buttons have no borders to share, so a separator goes between them.
    const children = variant === "outline"
      ? buttons
      : buttons.flatMap((button, index) =>
        index === 0
          ? [button]
          : [
            ButtonGroupSeparator(h, {
              orientation: orientation === "vertical" ? "horizontal" : "vertical",
              class: "bg-primary-foreground/25"
            }).key(`separator-${index}`),
            button
          ]
      )
    return ButtonGroup(h, { orientation, label: "Message actions" }).children(...children)
  },
  code: (values) => {
    const orientation = values.text("orientation")
    const group = options({ label: "Message actions", orientation }, { orientation: "horizontal" })
    const button = options(
      { variant: values.text("variant"), size: values.text("size") },
      { variant: "default", size: "default" }
    )
    const props = values.on("disabled") ? "props: { disabled: true }" : ""
    const all = [button.slice(2, -2), props].filter((part) => part !== "").join(", ")
    const make = (label: string) => `  Button(h, ${all === "" ? "{}" : `{ ${all} }`}).children(${JSON.stringify(label)})`
    const separator = `  ButtonGroupSeparator(h, ${
      orientation === "vertical" ? "{ orientation: \"horizontal\", " : "{ "
    }class: "bg-primary-foreground/25" })`
    const lines = values.text("variant") === "outline"
      ? labels.map(make)
      : labels.flatMap((label, index) => index === 0 ? [make(label)] : [separator, make(label)])
    return `ButtonGroup(h, ${group}).children(\n${lines.join(",\n")}\n)`
  }
})
