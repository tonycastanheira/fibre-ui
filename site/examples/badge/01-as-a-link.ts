import type { Html } from "effect/ui/html"
import { badgeVariants } from "#ui/badge"

export const meta = { title: "As a link", about: "`badgeVariants` on an `<a>` gives a badge that goes somewhere, such as a tag that opens its filtered list. It gains a hover colour." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex flex-wrap items-center gap-2").children(
    h.a.attr("href", "#tag-billing").class(badgeVariants({ variant: "outline" })).children("Billing"),
    h.a.attr("href", "#tag-onboarding").class(badgeVariants({ variant: "outline" })).children("Onboarding"),
    h.a.attr("href", "#tag-reports").class(badgeVariants({ variant: "outline" })).children("Reports")
  )
