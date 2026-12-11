import type { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { ErrorPage } from "#ui/error-page"

export const meta = { title: "Something broke", about: "For a 500, say it was on your side and what to try. `details` gives a reference to quote to support." }

export default <Msg>(h: Html.H<Msg>) =>
  ErrorPage(h, {
    level: 2,
    class: "min-h-0 py-8",
    code: "500",
    title: "Something went wrong on our side",
    description: "Your rota is saved. Try again in a minute; if it keeps happening, contact support.",
    actions: [
      h.a.class(buttonVariants({})).attr("href", "#retry").children("Try again"),
      h.a.class(buttonVariants({ variant: "outline" })).attr("href", "#support").children("Contact support")
    ],
    details: "Reference: req_41c07e"
  })
