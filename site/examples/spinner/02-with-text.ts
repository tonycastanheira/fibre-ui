import type { Html } from "effect/ui/html"
import { Spinner } from "#ui/spinner"

export const meta = { title: "With text", about: "When words beside it say what's happening, make the spinner `decorative` and put the status role on the text." }

export default <Msg>(h: Html.H<Msg>) =>
  h.p.attr("role", "status").class("m-0 flex items-center gap-2 text-[13px] text-muted-foreground").children(
    Spinner(h, { size: "sm", decorative: true }),
    "Checking the room is free…"
  )
