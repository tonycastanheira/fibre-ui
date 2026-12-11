import type { Html } from "effect/ui/html"
import { Check, CircleX, Info, TriangleAlert } from "lucide"
import { Alert, AlertTitle } from "#ui/alert"
import { Icon } from "#ui/icon"

export const meta = { title: "Title only", about: "A one-line alert for a short message. Every variant, from `default` to `destructive`." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid w-full max-w-md gap-2").children(
    Alert(h).children(Icon(h, { icon: Info }), AlertTitle(h).children("The ward list updates every hour.")),
    Alert(h, { variant: "info" }).children(Icon(h, { icon: Info }), AlertTitle(h).children("Two shifts still need cover.")),
    Alert(h, { variant: "success" }).children(Icon(h, { icon: Check }), AlertTitle(h).children("Every shift is covered.")),
    Alert(h, { variant: "warning" }).children(Icon(h, { icon: TriangleAlert }), AlertTitle(h).children("Leave requests close tomorrow.")),
    Alert(h, { variant: "destructive" }).children(Icon(h, { icon: CircleX }), AlertTitle(h).children("The rota couldn't be published."))
  )
