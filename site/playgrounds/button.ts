import { Button, type ButtonSize, type ButtonVariant } from "#ui/button"
import { options, playground } from "../playground.ts"

const variants: ReadonlyArray<ButtonVariant> = ["default", "secondary", "outline", "ghost", "brand", "destructive", "link"]
const sizes: ReadonlyArray<ButtonSize> = ["sm", "default", "lg"]

export default playground({
  name: "button",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "default" },
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "toggle", name: "loading", label: "Loading", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "label", label: "Label", initial: "Save changes" }
  ],
  render: (h, values) =>
    Button(h, {
      variant: variants.find((each) => each === values.text("variant")) ?? "default",
      size: sizes.find((each) => each === values.text("size")) ?? "default",
      loading: values.on("loading"),
      props: { disabled: values.on("disabled") }
    }).children(values.text("label")),
  code: (values) => {
    const given = options(
      { variant: values.text("variant"), size: values.text("size"), loading: values.on("loading") },
      { variant: "default", size: "default" }
    )
    const props = values.on("disabled") ? "props: { disabled: true }" : ""
    const all = [given.slice(2, -2), props].filter((part) => part !== "").join(", ")
    return `Button(h, { ${all}${all === "" ? "" : ", "}onPress: Msg.Saved() }).children(${JSON.stringify(values.text("label"))})`
  }
})
