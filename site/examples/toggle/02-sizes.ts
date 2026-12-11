import type { Html } from "effect/ui/html"
import { Toggle } from "#ui/toggle"

export const meta = { title: "Sizes", about: "`sm`, `default` and `lg`, here pressed, to sit beside buttons and inputs of the same height." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex flex-wrap items-center gap-3").children(
    Toggle(h, { variant: "outline", size: "sm", props: { pressed: true } }).children("Show weekends"),
    Toggle(h, { variant: "outline", props: { pressed: true } }).children("Show weekends"),
    Toggle(h, { variant: "outline", size: "lg", props: { pressed: true } }).children("Show weekends")
  )
