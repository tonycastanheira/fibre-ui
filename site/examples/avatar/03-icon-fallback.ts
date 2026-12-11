import type { Html } from "effect/ui/html"
import { Avatar } from "effect/ui/kit"
import { AvatarFallback, AvatarRoot, AvatarStatus } from "#ui/avatar"

export const meta = { title: "No name yet", about: "For an invited person with no name, the fallback holds an icon, and `AvatarStatus` says they haven't joined." }

export default <Msg>(h: Html.H<Msg>) =>
  Avatar(h, {
    key: "avatar-icon-fallback",
    view: (avatar) =>
      AvatarRoot(h, avatar, { size: "lg", shape: "rounded" }).children(
        AvatarFallback(h, avatar)?.attrs({ role: "img", "aria-label": "Invited person" }).children(
          h.svg.attrs({ viewBox: "0 0 24 24", "aria-hidden": "true" }).children(
            h.path.attrs({ d: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6", fill: "none", stroke: "currentColor", "stroke-width": "1.5" })
          )
        ),
        AvatarStatus(h, { status: "offline", label: "Invitation not accepted" })
      )
  })
