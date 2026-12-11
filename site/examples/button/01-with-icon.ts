import type { Html } from "effect/ui/html"
import { Plus } from "lucide"
import { Button } from "#ui/button"
import { Icon } from "#ui/icon"

export const meta = { title: "With an icon", about: "An icon before the label. It is hidden from screen readers: the label names the button." }

export default <Msg>(h: Html.H<Msg>) =>
  Button(h, { variant: "outline" }).children(
    Icon(h, { icon: Plus }),
    "New project"
  )
