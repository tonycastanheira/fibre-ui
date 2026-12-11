import type { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { CtaBand } from "#ui/cta-band"

export const meta = { title: "Quiet", about: "`tone: \"quiet\"` is a bordered card, for a page that already has a brand-coloured block." }

export default <Msg>(h: Html.H<Msg>) =>
  CtaBand(h, {
    id: "example-cta-quiet",
    tone: "quiet",
    headingLevel: 3,
    title: "Questions about billing?",
    description: "Talk to someone who has set it up for practices like yours.",
    actions: [
      h.a.class(buttonVariants({})).attr("href", "#contact").children("Book a call"),
      h.a.class(buttonVariants({ variant: "outline" })).attr("href", "#guide").children("Read the setup guide")
    ],
    class: "w-full"
  })
