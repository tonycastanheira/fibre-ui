import type { Html } from "effect/ui/html"
import { StatusDot } from "#ui/status-dot"
import { UserCard } from "#ui/user-card"

export const meta = { title: "Compact", about: "Name, role and status only. With no `image`, the initials stand in." }

export default <Msg>(h: Html.H<Msg>) =>
  UserCard(h, {
    headingLevel: 4,
    class: "w-full max-w-64",
    name: "Sara",
    role: "Charge nurse, night shift",
    status: StatusDot(h, { tone: "away", label: "On a break" })
  })
