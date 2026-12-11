import type { Html } from "effect/ui/html"
import { TableOfContents } from "#ui/table-of-contents"

export const meta = { title: "Beside an article", about: "Next to the text it lists, with its own `label`. Each item's `id` is a heading's `id` on the page." }

const sections = [
  { id: "table-of-contents-article-before", label: "Before you start" },
  { id: "table-of-contents-article-steps", label: "Steps" },
  { id: "table-of-contents-article-after", label: "Afterwards" }
]

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid w-full max-w-2xl gap-8 text-[13px] sm:grid-cols-[1fr_12rem]").children(
    h.article.class("grid gap-3").children(
      ...sections.flatMap((section) => [
        h.h4.class("m-0 text-sm font-semibold").attr("id", section.id).children(section.label),
        h.p.class("m-0 text-muted-foreground").children("Gather what you need and read the whole procedure once before you begin.")
      ])
    ),
    TableOfContents(h, { label: "In this procedure", active: "table-of-contents-article-steps", items: sections, class: "sm:sticky sm:top-4 self-start" })
  )
