import type { Html } from "effect/ui/html"
import { ChevronLeft, ChevronRight } from "lucide"
import { Button } from "#ui/button"
import { ButtonGroup, ButtonGroupText } from "#ui/button-group"
import { Icon } from "#ui/icon"

export const meta = { title: "Right to left", about: "The joined corners follow the reading direction. Flip arrow icons yourself with `rtl:-scale-x-100`." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.attrs({ dir: "rtl", lang: "ar" }).children(
    ButtonGroup(h, { label: "الصفحات" }).children(
      Button(h, { variant: "outline", size: "icon" }).attr("aria-label", "الصفحة السابقة").children(Icon(h, { icon: ChevronLeft, class: "rtl:-scale-x-100" })),
      ButtonGroupText(h).children("الصفحة 2 من 8"),
      Button(h, { variant: "outline", size: "icon" }).attr("aria-label", "الصفحة التالية").children(Icon(h, { icon: ChevronRight, class: "rtl:-scale-x-100" }))
    )
  )
