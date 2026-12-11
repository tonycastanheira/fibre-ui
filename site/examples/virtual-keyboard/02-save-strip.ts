import type { Html } from "effect/ui/html"
import { Button } from "#ui/button"
import { KeyboardBar } from "#ui/virtual-keyboard"

export const meta = { title: "Save strip", about: "A `KeyboardBar` with the form's actions, so Save stays in reach above the keyboard on a long form." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("relative h-40 w-full max-w-xs transform-gpu overflow-hidden rounded-xl border bg-card").children(
    KeyboardBar(h, { class: "justify-end" }).children(
      Button(h, { variant: "ghost", size: "sm" }).children("Cancel"),
      Button(h, { size: "sm" }).children("Save shift")
    )
  )
