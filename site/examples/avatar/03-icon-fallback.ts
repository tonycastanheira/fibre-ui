import type { Html } from "effect/ui/html"
import { Avatar } from "effect/ui/kit"
import { User } from "lucide"
import { AvatarFallback, AvatarRoot, AvatarStatus } from "#ui/avatar"
import { Icon } from "#ui/icon"

export const meta = { title: "No name yet", about: "For an invited person with no name, the fallback holds an icon, and `AvatarStatus` says they haven't joined." }

export default <Msg>(h: Html.H<Msg>) =>
  Avatar(h, {
    key: "avatar-icon-fallback",
    view: (avatar) =>
      AvatarRoot(h, avatar, { size: "lg", shape: "rounded" }).children(
        AvatarFallback(h, avatar)?.attrs({ role: "img", "aria-label": "Invited person" }).children(
          Icon(h, { icon: User })
        ),
        AvatarStatus(h, { status: "offline", label: "Invitation not accepted" })
      )
  })
