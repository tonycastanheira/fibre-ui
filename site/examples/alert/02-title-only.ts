import type { Html } from "effect/ui/html"
import { Alert, AlertTitle } from "#ui/alert"

export const meta = { title: "Title only", about: "A one-line alert for a short message. Every variant, from `default` to `destructive`." }

const icon = <Msg>(h: Html.H<Msg>, d: string) =>
  h.svg.attrs({ viewBox: "0 0 24 24", "aria-hidden": "true" }).children(
    h.path.attrs({ d, fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
  )

const circle = "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z"

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid w-full max-w-md gap-2").children(
    Alert(h).children(icon(h, `${circle}M12 16v-4.5M12 8h.01`), AlertTitle(h).children("The ward list updates every hour.")),
    Alert(h, { variant: "info" }).children(icon(h, `${circle}M12 16v-4.5M12 8h.01`), AlertTitle(h).children("Two shifts still need cover.")),
    Alert(h, { variant: "success" }).children(icon(h, "M5 12.5 10 17l9-10"), AlertTitle(h).children("Every shift is covered.")),
    Alert(h, { variant: "warning" }).children(icon(h, "M10.3 3.9 2.4 17.5a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0ZM12 9v4M12 16.5h.01"), AlertTitle(h).children("Leave requests close tomorrow.")),
    Alert(h, { variant: "destructive" }).children(icon(h, `${circle}M15 9l-6 6M9 9l6 6`), AlertTitle(h).children("The rota couldn't be published."))
  )
