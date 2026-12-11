import { Drawer } from "effect/ui/kit"
import {
  DrawerBackdrop,
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerHeader,
  DrawerPopup,
  DrawerScrollArea,
  DrawerTitle,
  DrawerViewport
} from "../../ui/drawer.ts"
import { type LabelFixture, noop } from "./fixture.ts"

/** No text of its own: the title, description and content are the caller's. */
export default {
  component: "drawer",
  english: {},
  view: (h) =>
    Drawer(h, {
      key: "fixture",
      props: { open: true },
      onEmit: { RequestedOpen: () => noop, RequestedClose: () => noop, Settled: () => noop, Snapped: () => noop },
      view: (drawer) =>
        h.div.children(
          drawer.portal(h.div)?.children(
            DrawerBackdrop(h, drawer),
            DrawerViewport(h, drawer).children(
              DrawerPopup(h, drawer).children(
                DrawerHandle(h),
                DrawerContent(h).children(
                  DrawerHeader(h).children(DrawerTitle(h, drawer).children("Filtros"), DrawerDescription(h, drawer).children("Escolha uma ala.")),
                  DrawerScrollArea(h, drawer, { label: "Alas" }).children(h.p.children("Ala 3"))
                )
              )
            )
          )
        )
    })
} satisfies LabelFixture
