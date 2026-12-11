import type { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "#ui/empty"

export const meta = { title: "No search results", about: "Say what was searched for and offer a way out, such as clearing the filters. No border: it fills the list's place." }

export default <Msg>(h: Html.H<Msg>) =>
  Empty(h, { class: "max-w-lg" }).children(
    EmptyHeader(h).children(
      EmptyMedia(h, { variant: "icon" }).children(
        h.svg.attrs({ viewBox: "0 0 24 24" }).children(
          h.path.attrs({ d: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round" })
        )
      ),
      EmptyTitle(h).children("No invoices match “overdue”"),
      EmptyDescription(h).children("Check the spelling, or search all invoices instead of this month's.")
    ),
    EmptyContent(h).children(
      h.a.attr("href", "#invoices").class(buttonVariants({ variant: "outline" })).children("Clear the search")
    )
  )
