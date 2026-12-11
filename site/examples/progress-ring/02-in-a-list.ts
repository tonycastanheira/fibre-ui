import type { Html } from "effect/ui/html"
import { ProgressRing } from "#ui/progress-ring"

export const meta = { title: "In a list", about: "Small rings beside each item, with `valueText` saying the count rather than a percentage." }

const modules = [
  { name: "Safe handover", done: 6, of: 6 },
  { name: "Escalating concerns", done: 3, of: 5 },
  { name: "Leading a shift", done: 0, of: 4 }
]

export default <Msg>(h: Html.H<Msg>) =>
  h.ul.attr("role", "list").class("m-0 grid list-none gap-3 p-0 text-[13px]").children(
    ...modules.map((module) =>
      h.li.class("flex items-center gap-3").children(
        ProgressRing(h, { label: module.name, value: module.done, max: module.of, valueText: `${module.done} of ${module.of} lessons`, size: "sm", tone: module.done === module.of ? "success" : "brand" }),
        h.span.class("flex-1 font-medium").children(module.name),
        h.span.class("text-muted-foreground tabular-nums").attr("aria-hidden", "true").children(`${module.done}/${module.of}`)
      )
    )
  )
