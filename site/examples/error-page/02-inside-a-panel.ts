import type { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { ErrorPage } from "#ui/error-page"

export const meta = { title: "Inside a panel, no code", about: "Leave out `code` when a number means nothing to the reader, and use `level: 2` inside a page." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("w-full rounded-xl border bg-card").children(
    ErrorPage(h, {
      level: 2,
      class: "min-h-0 py-10",
      title: "You don't have access to this ward",
      description: "Ask a ward manager to add you, or pick another ward.",
      actions: h.a.class(buttonVariants({ variant: "outline" })).attr("href", "#wards").children("See your wards")
    })
  )
