import { Badge, BadgeDot, BadgeRemove, type BadgeSize, type BadgeVariant } from "#ui/badge"
import { options, playground } from "../playground.ts"

const variants: ReadonlyArray<BadgeVariant> = ["default", "secondary", "outline", "brand", "success", "warning", "destructive"]
const sizes: ReadonlyArray<BadgeSize> = ["sm", "default", "lg"]

export default playground({
  name: "badge",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "success" },
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "toggle", name: "dot", label: "Dot", initial: true },
    { kind: "toggle", name: "removable", label: "Removable", initial: false },
    { kind: "text", name: "label", label: "Label", initial: "Paid" }
  ],
  render: (h, values) =>
    Badge(h, {
      variant: variants.find((each) => each === values.text("variant")) ?? "default",
      size: sizes.find((each) => each === values.text("size")) ?? "default"
    }).children(
      values.on("dot") ? BadgeDot(h) : null,
      values.text("label"),
      values.on("removable") ? BadgeRemove(h, { label: `Remove ${values.text("label")}` }) : null
    ),
  code: (values) => {
    const given = options({ variant: values.text("variant"), size: values.text("size") }, { variant: "default", size: "default" })
    const label = values.text("label")
    const children = [
      values.on("dot") ? "BadgeDot(h)" : "",
      JSON.stringify(label),
      values.on("removable") ? `BadgeRemove(h, { label: ${JSON.stringify(`Remove ${label}`)} }).on("click", Msg.Removed())` : ""
    ].filter((part) => part !== "")
    return `Badge(h${given === "" ? "" : `, ${given}`}).children(${children.join(", ")})`
  }
})
