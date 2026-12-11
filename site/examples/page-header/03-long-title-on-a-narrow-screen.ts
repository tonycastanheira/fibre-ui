import type { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { PageHeader } from "#ui/page-header"

export const meta = { title: "A long title in a narrow space", about: "When the title and the actions don't fit side by side, the actions move under it." }

export default <Msg>(h: Html.H<Msg>) =>
  PageHeader(h, {
    level: 2,
    class: "w-full max-w-sm",
    title: "Quarterly staffing review for the surgical wards",
    description: "Draft, shared with the ward managers.",
    actions: [
      h.button.class(buttonVariants({ variant: "outline", size: "sm" })).attr("type", "button").children("Share"),
      h.button.class(buttonVariants({ size: "sm" })).attr("type", "button").children("Publish")
    ]
  })
