import type { Html } from "effect/ui/html"
import { Button } from "#ui/button"
import { ButtonGroup, ButtonGroupText } from "#ui/button-group"

export const meta = { title: "Right to left", about: "The joined corners follow the reading direction. Flip arrow icons yourself with `rtl:-scale-x-100`." }

const chevron = <Msg>(h: Html.H<Msg>, d: string) =>
  h.svg.class("rtl:-scale-x-100").attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
    h.path.attrs({ d, fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" })
  )

export default <Msg>(h: Html.H<Msg>) =>
  h.div.attrs({ dir: "rtl", lang: "ar" }).children(
    ButtonGroup(h, { label: "الصفحات" }).children(
      Button(h, { variant: "outline", size: "icon" }).attr("aria-label", "الصفحة السابقة").children(chevron(h, "M10 3.5L5.5 8l4.5 4.5")),
      ButtonGroupText(h).children("الصفحة 2 من 8"),
      Button(h, { variant: "outline", size: "icon" }).attr("aria-label", "الصفحة التالية").children(chevron(h, "M6 3.5L10.5 8 6 12.5"))
    )
  )
