import type { Html } from "effect/ui/html"
import { Alert, AlertDescription, AlertTitle } from "#ui/alert"

export const meta = { title: "Right to left", about: "The icon sits at the start of the line, so it moves to the right in `dir=\"rtl\"`, and the text follows." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.attrs({ dir: "rtl", lang: "ar" }).class("w-full max-w-md").children(
    Alert(h, { variant: "warning" }).children(
      h.svg.attrs({ viewBox: "0 0 24 24", "aria-hidden": "true" }).children(
        h.path.attrs({ d: "M10.3 3.9 2.4 17.5a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0ZM12 9v4M12 16.5h.01", fill: "none", stroke: "currentColor", "stroke-width": "2" })
      ),
      AlertTitle(h).children("تنتهي الفترة التجريبية بعد ٣ أيام"),
      AlertDescription(h).children("أضف طريقة دفع للاحتفاظ بمشاريعك.")
    )
  )
