import type { Html } from "effect/ui/html"
import { Avatar } from "effect/ui/kit"
import { AvatarFallback, AvatarRoot, type AvatarSize } from "#ui/avatar"

export const meta = { title: "Sizes", about: "From `xs`, 24px, for dense lists, to `xl`, 64px, for a profile header. The initials scale with it." }

const sizes: ReadonlyArray<AvatarSize> = ["xs", "sm", "md", "lg", "xl"]

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex items-end gap-3").children(
    sizes.map((size) =>
      Avatar(h, {
        key: `avatar-size-${size}`,
        view: (avatar) =>
          AvatarRoot(h, avatar, { size }).children(
            AvatarFallback(h, avatar)?.children(h.span.attr("aria-hidden", "true").children("LI"), h.span.class("sr-only").children(`Lina, ${size}`))
          )
      })
    )
  )
