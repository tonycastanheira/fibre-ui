import type { Html } from "effect/ui/html"
import { ScrollArea } from "effect/ui/kit"
import { ScrollAreaContent, ScrollAreaRoot, ScrollAreaScrollbar, ScrollAreaViewport } from "#ui/scroll-area"

export const meta = { title: "Scrolling sideways", about: "A row of cards wider than its box. `fade: \"x\"` softens the edges with more beyond, and a `horizontal` scrollbar sits below." }

const days = ["Mon 8", "Tue 9", "Wed 10", "Thu 11", "Fri 12", "Sat 13", "Sun 14", "Mon 15", "Tue 16", "Wed 17"]

export default <Msg>(h: Html.H<Msg>) =>
  ScrollArea(h, {
    key: "scroll-area-horizontal",
    view: (scrollArea) =>
      ScrollAreaRoot(h, scrollArea, { class: "w-full max-w-md" }).children(
        ScrollAreaViewport(h, scrollArea, { fade: "x", label: "Days" }).children(
          ScrollAreaContent(h, scrollArea, { class: "flex w-max gap-2 pb-3" }).children(
            days.map((day) =>
              h.div.key(day).class("grid w-24 gap-0.5 rounded-md border bg-card p-3 text-[13px]").children(
                h.span.class("font-medium").children(day),
                h.span.class("text-muted-foreground").children("3 shifts")
              )
            )
          )
        ),
        ScrollAreaScrollbar(h, scrollArea, { orientation: "horizontal" })
      )
  })
