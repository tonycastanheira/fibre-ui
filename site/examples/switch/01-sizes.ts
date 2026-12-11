import type { Html } from "effect/ui/html"
import { Switch, SwitchLabel } from "#ui/switch"

export const meta = { title: "Sizes", about: "`sm` for dense rows and tables, `default` for forms, `lg` for touch screens." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex flex-wrap items-center gap-6").children(
    SwitchLabel(h).children(Switch(h, { size: "sm", props: { checked: true } }), "Small"),
    SwitchLabel(h).children(Switch(h, { props: { checked: true } }), "Default"),
    SwitchLabel(h).children(Switch(h, { size: "lg", props: { checked: true } }), "Large")
  )
