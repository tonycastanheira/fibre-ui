import { Hero } from "../../ui/hero.ts"
import type { LabelFixture } from "./fixture.ts"

// No text of its own: every word comes from the caller.
export default {
  component: "hero",
  english: {},
  view: (h) =>
    Hero(h, {
      eyebrow: "Novo",
      title: "Aprenda no seu ritmo",
      description: "Cursos curtos para equipas ocupadas.",
      actions: h.a.attr("href", "#").children("Começar"),
      media: h.img.attrs({ src: "/x.png", alt: "Painel" }),
      align: "start"
    })
} satisfies LabelFixture
