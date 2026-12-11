import { ScrollArea } from "effect/ui/kit"
import { ScrollAreaContent, ScrollAreaRoot, ScrollAreaScrollbar, ScrollAreaViewport } from "../../ui/scroll-area.ts"
import type { LabelFixture } from "./fixture.ts"

// No words of its own: the viewport's name and the content come from the caller.
export default {
  component: "scroll-area",
  english: {},
  view: (h) =>
    ScrollArea(h, {
      view: (scrollArea) =>
        ScrollAreaRoot(h, scrollArea, { class: "h-32" }).children(
          ScrollAreaViewport(h, scrollArea, { label: "Release tags" }).children(
            ScrollAreaContent(h, scrollArea).children("v1.0")
          ),
          ScrollAreaScrollbar(h, scrollArea, { keepMounted: true })
        )
    })
} satisfies LabelFixture
