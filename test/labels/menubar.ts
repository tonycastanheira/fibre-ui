import { Menu, Menubar } from "effect/ui/kit"
import { MenuItem, MenuPopup, MenuPositioner } from "../../ui/menu.ts"
import { MenubarRoot, MenubarTrigger } from "../../ui/menubar.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// The bar has no words of its own: its name, triggers and items are the
// caller's. Drawn with its menu open.
export default {
  component: "menubar",
  english: {},
  view: (h) =>
    Menubar(h, {
      key: "fixture",
      view: (menubar) =>
        MenubarRoot(h, menubar, { label: "Lorem" }).children(
          Menu(h, {
            key: "a",
            props: { open: true, items: [{ value: "x", label: "Ipsum" }] },
            onEmit: {
              RequestedOpen: () => noop,
              RequestedClose: () => noop,
              Picked: () => noop,
              Highlighted: () => undefined,
              RequestedQuery: () => undefined,
              Settled: () => undefined
            },
            view: (menu) =>
              h.div.children(
                MenubarTrigger(h, menu).children("Alpha"),
                MenuPositioner(h, menu).children(MenuPopup(h, menu).children(MenuItem(h, menu, { value: "x" }).children("Ipsum")))
              )
          })
        )
    })
} satisfies LabelFixture
