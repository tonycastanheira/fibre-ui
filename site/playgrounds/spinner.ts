import { Spinner, type SpinnerSize, type SpinnerVariant } from "#ui/spinner"
import { options, playground } from "../playground.ts"

const variants: ReadonlyArray<SpinnerVariant> = ["default", "brand", "muted"]
const sizes: ReadonlyArray<SpinnerSize> = ["xs", "sm", "default", "lg", "xl"]

export default playground({
  name: "spinner",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "brand" },
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "lg" },
    { kind: "toggle", name: "decorative", label: "Decorative", initial: false },
    { kind: "text", name: "label", label: "Label", initial: "Loading invoices" }
  ],
  render: (h, values) => {
    const decorative = values.on("decorative")
    const spinner = Spinner(h, {
      variant: variants.find((each) => each === values.text("variant")) ?? "default",
      size: sizes.find((each) => each === values.text("size")) ?? "default",
      label: values.text("label"),
      decorative
    })
    return decorative
      ? h.p.attr("role", "status").class("m-0 flex items-center gap-2 text-[13px]").children(spinner, values.text("label"))
      : spinner
  },
  code: (values) => {
    const decorative = values.on("decorative")
    const given = options(
      {
        variant: values.text("variant"),
        size: values.text("size"),
        label: decorative ? undefined : values.text("label"),
        decorative
      },
      { variant: "default", size: "default", label: "Loading" }
    )
    const spinner = `Spinner(h${given === "" ? "" : `, ${given}`})`
    return decorative
      ? `h.p.attr("role", "status").children(\n  ${spinner},\n  ${JSON.stringify(values.text("label"))}\n)`
      : spinner
  }
})
