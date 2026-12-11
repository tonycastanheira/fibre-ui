import type { Html } from "effect/ui/html"
import { Banner } from "#ui/banner"
import { buttonVariants } from "#ui/button"

export const meta = { title: "A long message with two actions", about: "The detail wraps under the title, and the actions move under the text when there isn't room beside it." }

export default <Msg>(h: Html.H<Msg>) =>
  Banner(h, {
    tone: "danger",
    class: "w-full max-w-lg",
    title: "Your last payment didn't go through",
    children: "We'll try again on Friday. If it fails a second time, new staff can't be added until the invoice is paid.",
    action: [
      h.a.class(buttonVariants({ variant: "outline", size: "sm" })).attr("href", "#invoice").children("View the invoice"),
      h.a.class(buttonVariants({ size: "sm" })).attr("href", "#card").children("Update the card")
    ]
  })
