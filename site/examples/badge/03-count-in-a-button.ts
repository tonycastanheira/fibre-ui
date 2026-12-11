import type { Html } from "effect/ui/html"
import { Badge } from "#ui/badge"
import { Button } from "#ui/button"

export const meta = { title: "A count in a button", about: "A number after the label. Add the word it counts for screen readers, so they hear \"Inbox 12 unread\", not \"Inbox 12\"." }

export default <Msg>(h: Html.H<Msg>) =>
  Button(h, { variant: "outline" }).children(
    "Inbox",
    Badge(h, { variant: "brand", size: "sm" }).children("12", h.span.class("sr-only").children(" unread"))
  )
