import { NavigationMenu } from "effect/ui/kit"
import {
  NavigationMenuArrow,
  NavigationMenuChevron,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuPanelLink,
  NavigationMenuPopup,
  NavigationMenuPortal,
  NavigationMenuPositioner,
  NavigationMenuRoot,
  NavigationMenuTrigger,
  NavigationMenuViewport
} from "../../ui/navigation-menu.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// The menu has no words of its own: every name is the caller's. Drawn with
// its panel open.
export default {
  component: "navigation-menu",
  english: {},
  view: (h) =>
    NavigationMenu(h, {
      key: "fixture",
      props: { value: "a", sideOffset: 10 },
      onEmit: { RequestedOpen: () => noop, RequestedClose: () => noop, Settled: () => undefined },
      view: (nav) =>
        NavigationMenuRoot(h, nav, { label: "Lorem" }).children(
          NavigationMenuList(h, nav).children(
            NavigationMenuItem(h, nav, { key: "a" }).children(
              NavigationMenuTrigger(h, nav, { value: "a" }).children("Alpha", NavigationMenuChevron(h))
            ),
            NavigationMenuItem(h, nav, { key: "b" }).children(NavigationMenuLink(h, nav, { href: "#b", active: true }).children("Beta"))
          ),
          NavigationMenuPortal(h, nav)?.children(
            NavigationMenuPositioner(h, nav).children(
              NavigationMenuPopup(h, nav).children(
                NavigationMenuArrow(h, nav),
                NavigationMenuViewport(h, nav).children(
                  h.div.key("a").children(
                    NavigationMenuPanelLink(h, nav, { href: "#c" }).children(h.span.children("Gamma"), h.p.children("Ipsum"))
                  )
                )
              )
            )
          )
        )
    })
} satisfies LabelFixture
