import type { Html } from "effect/ui/html"
import { TriangleAlert } from "lucide"
import { Alert, AlertDescription, AlertTitle } from "#ui/alert"
import { Icon } from "#ui/icon"

export const meta = { title: "Right to left", about: "The icon sits at the start of the line, so it moves to the right in `dir=\"rtl\"`, and the text follows." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.attrs({ dir: "rtl", lang: "ar" }).class("w-full max-w-md").children(
    Alert(h, { variant: "warning" }).children(
      Icon(h, { icon: TriangleAlert }),
      AlertTitle(h).children("تنتهي الفترة التجريبية بعد ٣ أيام"),
      AlertDescription(h).children("أضف طريقة دفع للاحتفاظ بمشاريعك.")
    )
  )
