import { ContextMenu } from "effect/ui/kit"
import { ContextMenuItem, ContextMenuPopup, ContextMenuPositioner, ContextMenuTrigger } from "../../ui/context-menu.ts"
import { type LabelFixture, noop } from "./fixture.ts"

/** No text of its own: the area's name and every item's words are the caller's. */
export default {
  component: "context-menu",
  english: {},
  view: (h) =>
    ContextMenu(h, {
      key: "fixture",
      props: { open: true, items: [{ value: "open", label: "Abrir" }] },
      onEmit: { RequestedOpen: () => noop, RequestedClose: () => noop, Picked: () => noop, Highlighted: () => noop, Settled: () => noop },
      view: (contextMenu) =>
        h.div.children(
          ContextMenuTrigger(h, contextMenu, { label: "relatório.pdf" }).children("relatório.pdf"),
          ContextMenuPositioner(h, contextMenu).children(
            ContextMenuPopup(h, contextMenu).children(ContextMenuItem(h, contextMenu, { value: "open" }).children("Abrir"))
          )
        )
    })
} satisfies LabelFixture
