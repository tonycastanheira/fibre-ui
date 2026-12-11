import { NavigationLinks } from "effect/ui/kit"
import {
  NavigationLinksBadge,
  NavigationLinksItem,
  NavigationLinksLink,
  NavigationLinksList,
  NavigationLinksRoot,
  NavigationLinksTitle
} from "../../ui/navigation-links.ts"
import type { LabelFixture } from "./fixture.ts"

// The links have no words of their own: every name is the caller's.
export default {
  component: "navigation-links",
  english: {},
  view: (h) =>
    NavigationLinks(h, {
      key: "fixture",
      props: { orientation: "vertical" },
      view: (links) =>
        NavigationLinksRoot(h, links, { label: "Lorem", orientation: "vertical" }).children(
          NavigationLinksList(h, links).children(
            NavigationLinksTitle(h, { key: "title" }).children("Ipsum"),
            NavigationLinksItem(h, links, { key: "a" }).children(
              NavigationLinksLink(h, links, { href: "#a", active: true }).children("Alpha", NavigationLinksBadge(h).children("3"))
            ),
            NavigationLinksItem(h, links, { key: "b" }).children(NavigationLinksLink(h, links, { href: "#b", disabled: true }).children("Beta"))
          )
        )
    })
} satisfies LabelFixture
