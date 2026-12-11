import type { Html } from "effect/ui/html"
import { Button } from "#ui/button"

export const meta = { title: "With an icon", about: "An icon before the label. It is hidden from screen readers: the label names the button." }

export default <Msg>(h: Html.H<Msg>) =>
  Button(h, { variant: "outline" }).children(
    h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
      h.path.attrs({ d: "M8 3v10M3 8h10", fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round" })
    ),
    "New project"
  )
