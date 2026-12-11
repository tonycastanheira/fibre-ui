import type { Html } from "effect/ui/html"
import { ScrollArea } from "effect/ui/kit"
import { ScrollAreaContent, ScrollAreaRoot, ScrollAreaScrollbar, ScrollAreaViewport } from "#ui/scroll-area"

export const meta = { title: "Right to left", about: "Under `dir=\"rtl\"` the content starts at the right, the fade follows it, and the vertical scrollbar moves to the left." }

const items = Array.from({ length: 24 }, (_, index) => `ملف ${index + 1}`)

export default <Msg>(h: Html.H<Msg>) =>
  h.div.attr("dir", "rtl").attr("lang", "ar").children(
    ScrollArea(h, {
      key: "scroll-area-rtl",
      view: (scrollArea) =>
        ScrollAreaRoot(h, scrollArea, { class: "h-48 w-56 rounded-md border bg-card" }).children(
          ScrollAreaViewport(h, scrollArea, { fade: "y", label: "الملفات" }).children(
            ScrollAreaContent(h, scrollArea, { class: "p-3" }).children(
              h.ul.class("m-0 grid list-none p-0 text-[13px]").children(
                items.map((item) => h.li.key(item).class("border-b py-1.5 last:border-b-0").children(item))
              )
            )
          ),
          ScrollAreaScrollbar(h, scrollArea)
        )
    })
  )
