import type { Html } from "effect/ui/html"
import { Kbd } from "#ui/kbd"

export const meta = { title: "Sizes", about: "`sm` for menus and dense rows, `default` in body text, `lg` beside larger type." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex flex-wrap items-center gap-3").children(
    Kbd(h, { size: "sm" }).children("Esc"),
    Kbd(h).children("Esc"),
    Kbd(h, { size: "lg" }).children("Esc")
  )
