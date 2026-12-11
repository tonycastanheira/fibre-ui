import type { Html } from "effect/ui/html"
import { cardVariants } from "#ui/card"

export const meta = { title: "A whole card as a link", about: "Put `cardVariants` on an `<a>` when the whole card goes somewhere. Keep other buttons out of it." }

export default <Msg>(h: Html.H<Msg>) =>
  h.a
    .attr("href", "#ward-3-north")
    .class(cardVariants({ class: "w-full max-w-sm px-5 no-underline transition-colors hover:bg-accent motion-reduce:transition-none" }))
    .children(
      h.span.class("text-sm font-semibold").children("Ward 3 North"),
      h.span.class("text-muted-foreground").children("28 beds · 14 of 16 shifts covered next week")
    )
