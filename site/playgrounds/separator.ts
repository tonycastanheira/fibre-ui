import { Separator, type SeparatorVariant } from "#ui/separator"
import { options, playground } from "../playground.ts"

const variants: ReadonlyArray<SeparatorVariant> = ["default", "strong", "brand", "dashed", "label"]
const orientations = ["horizontal", "vertical"] as const

export default playground({
  name: "separator",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "default" },
    { kind: "choice", name: "orientation", label: "Orientation", options: orientations, initial: "horizontal" },
    { kind: "text", name: "label", label: "Label (label variant)", initial: "or" }
  ],
  render: (h, values) => {
    const variant = variants.find((each) => each === values.text("variant")) ?? "default"
    if (variant === "label") {
      return h.div.class("grid w-64 gap-3 text-[13px]").children(
        h.p.class("m-0").children("Continue with a passkey"),
        Separator(h, { variant: "label" }).children(values.text("label")),
        h.p.class("m-0").children("Continue with email")
      )
    }
    const orientation = orientations.find((each) => each === values.text("orientation")) ?? "horizontal"
    return orientation === "vertical"
      ? h.div.class("flex h-5 items-center gap-3 text-[13px]").children(
        h.span.children("Draft"),
        Separator(h, { variant, props: { orientation } }),
        h.span.children("Edited 2 hours ago")
      )
      : h.div.class("grid w-64 gap-3 text-[13px]").children(
        h.p.class("m-0").children("Project settings"),
        Separator(h, { variant }),
        h.p.class("m-0").children("Danger zone")
      )
  },
  code: (values) => {
    const variant = values.text("variant")
    if (variant === "label") {
      return `Separator(h, { variant: "label" }).children(${JSON.stringify(values.text("label"))})`
    }
    const given = options({ variant }, { variant: "default" })
    const props = values.text("orientation") === "vertical" ? "props: { orientation: \"vertical\" }" : ""
    const all = [given.slice(2, -2), props].filter((part) => part !== "").join(", ")
    return all === "" ? "Separator(h)" : `Separator(h, { ${all} })`
  }
})
