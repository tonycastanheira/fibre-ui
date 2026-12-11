import type { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { Hero } from "#ui/hero"

export const meta = { title: "Beside a picture", about: "`align: \"start\"` puts the words at the start and the `media` beside them from `lg` up; right to left, they swap sides." }

export default <Msg>(h: Html.H<Msg>) =>
  Hero(h, {
    level: 2,
    align: "start",
    class: "py-8 sm:py-10",
    title: "Rotas that fill themselves",
    description: "See every gap a week ahead, and offer shifts to the right people in one go.",
    actions: h.a.class(buttonVariants({ size: "lg" })).attr("href", "#start").children("Start free"),
    media: h.div.class("grid gap-2 rounded-xl border bg-card p-4 text-[13px]").attrs({ role: "img", "aria-label": "A rota with two open shifts" }).children(
      ...["Mon · Full", "Tue · 1 open shift", "Wed · Full", "Thu · 1 open shift"].map((day) =>
        h.div.class("rounded-md bg-muted px-3 py-2").children(day)
      )
    )
  })
