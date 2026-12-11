import type { Html } from "effect/ui/html"
import { Button } from "#ui/button"

export const meta = { title: "Icon only", about: "A square button with no visible label needs an `aria-label`, which is also what a tooltip should say." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex gap-2").children(
    Button(h, { variant: "outline", size: "icon" }).attr("aria-label", "Search").children(
      h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
        h.path.attrs({ d: "M7 12.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM14.5 14.5l-3.6-3.6", fill: "none", stroke: "currentColor", "stroke-width": "1.5" })
      )
    ),
    Button(h, { variant: "ghost", size: "icon-sm" }).attr("aria-label", "Close").children(
      h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
        h.path.attrs({ d: "M4 4l8 8M12 4l-8 8", fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round" })
      )
    )
  )
