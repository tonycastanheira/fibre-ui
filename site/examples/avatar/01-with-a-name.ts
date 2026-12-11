import type { Html } from "effect/ui/html"
import { Avatar } from "effect/ui/kit"
import { AvatarFallback, AvatarImage, AvatarRoot } from "#ui/avatar"

export const meta = { title: "Beside a name", about: "When the name is written next to it, the avatar is decoration: give the image `alt: \"\"` and hide the initials." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex items-center gap-3 text-[13px]").children(
    Avatar(h, {
      key: "avatar-with-a-name",
      view: (avatar) =>
        AvatarRoot(h, avatar, { variant: "brand" }).children(
          AvatarImage(h, avatar, { alt: "" }),
          AvatarFallback(h, avatar)?.attr("aria-hidden", "true").children("TM")
        )
    }),
    h.div.class("grid").children(
      h.span.class("font-medium").children("Tomas"),
      h.span.class("text-muted-foreground").children("Charge nurse, Ward 4B")
    )
  )
