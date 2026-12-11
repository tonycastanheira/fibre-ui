import type { Html } from "effect/ui/html"
import { Search } from "lucide"
import { buttonVariants } from "#ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "#ui/empty"
import { Icon } from "#ui/icon"

export const meta = { title: "No search results", about: "Say what was searched for and offer a way out, such as clearing the filters. No border: it fills the list's place." }

export default <Msg>(h: Html.H<Msg>) =>
  Empty(h, { class: "max-w-lg" }).children(
    EmptyHeader(h).children(
      EmptyMedia(h, { variant: "icon" }).children(
        Icon(h, { icon: Search })
      ),
      EmptyTitle(h).children("No invoices match “overdue”"),
      EmptyDescription(h).children("Check the spelling, or search all invoices instead of this month's.")
    ),
    EmptyContent(h).children(
      h.a.attr("href", "#invoices").class(buttonVariants({ variant: "outline" })).children("Clear the search")
    )
  )
