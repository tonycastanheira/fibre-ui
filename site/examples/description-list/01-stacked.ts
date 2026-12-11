import type { Html } from "effect/ui/html"
import { DescriptionList } from "#ui/description-list"

export const meta = { title: "Stacked", about: "`layout: \"stacked\"` puts each detail under its term at any width, for a narrow panel." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("w-full max-w-64 rounded-lg border bg-card p-4").children(
    DescriptionList(h, {
      layout: "stacked",
      items: [
        { term: "Ward", details: "Cardiology, 4th floor" },
        { term: "Manager", details: "Extension 2210" },
        { term: "Visiting hours", details: "14:00 to 20:00" }
      ]
    })
  )
