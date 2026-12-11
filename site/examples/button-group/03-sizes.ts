import type { Html } from "effect/ui/html"
import { Button } from "#ui/button"
import { ButtonGroup } from "#ui/button-group"

export const meta = { title: "Sizes", about: "The group takes its height from its buttons: give every button in it the same `size`." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex flex-wrap items-center gap-4").children(
    ButtonGroup(h, { label: "Zoom, small" }).children(
      Button(h, { variant: "outline", size: "sm" }).children("50%"),
      Button(h, { variant: "outline", size: "sm" }).children("100%"),
      Button(h, { variant: "outline", size: "sm" }).children("200%")
    ),
    ButtonGroup(h, { label: "Zoom, large" }).children(
      Button(h, { variant: "outline", size: "lg" }).children("50%"),
      Button(h, { variant: "outline", size: "lg" }).children("100%"),
      Button(h, { variant: "outline", size: "lg" }).children("200%")
    )
  )
