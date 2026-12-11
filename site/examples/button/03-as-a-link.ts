import type { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"

export const meta = { title: "A link that looks like a button", about: "Navigation stays a link: put `buttonVariants` on an `<a>` rather than making a button navigate." }

export default <Msg>(h: Html.H<Msg>) =>
  h.a.attr("href", "#pricing").class(buttonVariants({ variant: "brand" })).children("See pricing")
