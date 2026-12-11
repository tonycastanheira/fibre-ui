import type { Html } from "effect/ui/html"
import { Switch, SwitchLabel } from "#ui/switch"

export const meta = { title: "Right to left", about: "In a `dir=\"rtl\"` layout the thumb travels the other way, so on still means the end of the line." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.attr("dir", "rtl").attr("lang", "ar").class("grid gap-3").children(
    SwitchLabel(h).children(Switch(h, { props: { checked: true } }), "الوضع الليلي"),
    SwitchLabel(h).children(Switch(h, { props: { checked: false } }), "الإشعارات")
  )
