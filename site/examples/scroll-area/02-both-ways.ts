import type { Html } from "effect/ui/html"
import { ScrollArea } from "effect/ui/kit"
import { ScrollAreaContent, ScrollAreaCorner, ScrollAreaRoot, ScrollAreaScrollbar, ScrollAreaViewport } from "#ui/scroll-area"

export const meta = { title: "Both ways", about: "Content wider and taller than its box gets two scrollbars, and a `ScrollAreaCorner` where they meet." }

const lines = Array.from({ length: 40 }, (_, index) =>
  `${String(index + 1).padStart(2, "0")}  2026-12-10T09:${String(index).padStart(2, "0")}:00Z  GET /api/projects/${index * 17}/members?include=roles,invitations 200`)

export default <Msg>(h: Html.H<Msg>) =>
  ScrollArea(h, {
    key: "scroll-area-both-ways",
    view: (scrollArea) =>
      ScrollAreaRoot(h, scrollArea, { class: "h-56 w-full max-w-md rounded-md border bg-card" }).children(
        ScrollAreaViewport(h, scrollArea, { label: "Request log" }).children(
          ScrollAreaContent(h, scrollArea, { class: "w-max p-3" }).children(
            h.pre.class("m-0 font-mono text-[12px] leading-6").children(lines.join("\n"))
          )
        ),
        ScrollAreaScrollbar(h, scrollArea),
        ScrollAreaScrollbar(h, scrollArea, { orientation: "horizontal" }),
        ScrollAreaCorner(h, scrollArea)
      )
  })
