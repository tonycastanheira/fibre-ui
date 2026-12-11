import { Avatar } from "effect/ui/kit"
import {
  AvatarFallback,
  AvatarImage,
  AvatarRoot,
  type AvatarShape,
  type AvatarSize,
  AvatarStatus,
  type AvatarStatusValue,
  type AvatarVariant
} from "#ui/avatar"
import { options, playground } from "../playground.ts"

const sizes: ReadonlyArray<AvatarSize> = ["xs", "sm", "md", "lg", "xl"]
const shapes: ReadonlyArray<AvatarShape> = ["circle", "rounded", "square"]
const avatarVariants: ReadonlyArray<AvatarVariant> = ["default", "brand"]
const statuses: ReadonlyArray<AvatarStatusValue | "none"> = ["none", "online", "away", "offline"]

const picture = "data:image/svg+xml;utf8," + encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='#0d9488'/>" +
    "<circle cx='32' cy='26' r='11' fill='#fff' fill-opacity='.9'/><path d='M12 60c3-12 11-17 20-17s17 5 20 17' fill='#fff' fill-opacity='.9'/></svg>"
)

export default playground({
  name: "avatar",
  controls: [
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "xl" },
    { kind: "choice", name: "shape", label: "Shape", options: shapes, initial: "circle" },
    { kind: "choice", name: "variant", label: "Variant", options: avatarVariants, initial: "default" },
    { kind: "choice", name: "status", label: "Status", options: statuses, initial: "online" },
    { kind: "toggle", name: "picture", label: "Picture", initial: false }
  ],
  render: (h, values) => {
    const status = statuses.find((each) => each === values.text("status")) ?? "none"
    return Avatar(h, {
      key: "playground-avatar",
      props: values.on("picture") ? { src: picture } : {},
      view: (avatar) =>
        AvatarRoot(h, avatar, {
          size: sizes.find((each) => each === values.text("size")) ?? "md",
          shape: shapes.find((each) => each === values.text("shape")) ?? "circle",
          variant: avatarVariants.find((each) => each === values.text("variant")) ?? "default"
        }).children(
          AvatarImage(h, avatar, { alt: "Rosa" }),
          AvatarFallback(h, avatar)?.children(h.span.attr("aria-hidden", "true").children("RO"), h.span.class("sr-only").children("Rosa")),
          status === "none" ? "" : AvatarStatus(h, { status })
        )
    })
  },
  code: (values) => {
    const root = options(
      { size: values.text("size"), shape: values.text("shape"), variant: values.text("variant") },
      { size: "md", shape: "circle", variant: "default" }
    )
    const status = values.text("status")
    return `Avatar(h, {
  key: "rosa",${values.on("picture") ? `\n  props: { src: "/people/rosa.jpg" },` : ""}
  view: (avatar) =>
    AvatarRoot(h, avatar${root === "" ? "" : `, ${root}`}).children(
      AvatarImage(h, avatar, { alt: "Rosa" }),
      AvatarFallback(h, avatar)?.children(
        h.span.attr("aria-hidden", "true").children("RO"),
        h.span.class("sr-only").children("Rosa")
      )${status === "none" ? "" : `,\n      AvatarStatus(h, { status: ${JSON.stringify(status)} })`}
    )
})`
  }
})
