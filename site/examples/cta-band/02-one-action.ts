import type { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { CtaBand } from "#ui/cta-band"

export const meta = { title: "One action", about: "Only `title` and `actions` are needed. On the brand colour, a `secondary` button keeps its contrast." }

export default <Msg>(h: Html.H<Msg>) =>
  CtaBand(h, {
    id: "example-cta-one",
    headingLevel: 3,
    title: "Fill next week's rota today",
    actions: h.a.class(buttonVariants({ variant: "secondary", size: "lg" })).attr("href", "#start").children("Start free"),
    class: "w-full"
  })
