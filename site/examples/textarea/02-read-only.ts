import type { Html } from "effect/ui/html"
import { Textarea } from "#ui/textarea"

export const meta = { title: "Read-only", about: "`readonly` keeps the text selectable and focusable, on a muted background, for something people may copy but not change." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid w-full max-w-80 gap-1.5 text-[13px]").children(
    h.label.attr("for", "textarea-read-only-terms").class("font-medium").children("Agreed scope"),
    Textarea(h, { size: "sm" })
      .attrs({ id: "textarea-read-only-terms", readonly: "" })
      .value("Two design reviews a month, with written notes within three working days of each review.")
  )
