import type { Html } from "effect/ui/html"
import { Toggle } from "#ui/toggle"

export const meta = { title: "Disabled", about: "`disabled: true` in `props` dims the toggle and keeps its pressed state visible, so people can still see the setting." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex flex-wrap items-center gap-3").children(
    Toggle(h, { variant: "outline", props: { pressed: false, disabled: true } }).children("Notify the ward"),
    Toggle(h, { variant: "outline", props: { pressed: true, disabled: true } }).children("Lock the rota")
  )
