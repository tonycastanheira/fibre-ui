import type { Html } from "effect/ui/html"
import { Search, X } from "lucide"
import { Button } from "#ui/button"
import { Icon } from "#ui/icon"

export const meta = { title: "Icon only", about: "A square button with no visible label needs an `aria-label`, which is also what a tooltip should say." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex gap-2").children(
    Button(h, { variant: "outline", size: "icon" }).attr("aria-label", "Search").children(
      Icon(h, { icon: Search })
    ),
    Button(h, { variant: "ghost", size: "icon-sm" }).attr("aria-label", "Close").children(
      Icon(h, { icon: X })
    )
  )
