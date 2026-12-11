import type { Html } from "effect/ui/html"
import { NavigationLinks } from "effect/ui/kit"
import {
  NavigationLinksBadge,
  NavigationLinksItem,
  NavigationLinksLink,
  NavigationLinksList,
  NavigationLinksRoot,
  NavigationLinksTitle
} from "#ui/navigation-links"

export const meta = { title: "A sidebar with sections", about: "A vertical list split by `NavigationLinksTitle`, with a `NavigationLinksBadge` count on one link." }

export default <Msg>(h: Html.H<Msg>) =>
  NavigationLinks(h, {
    key: "example-navigation-links-sidebar",
    props: { orientation: "vertical" },
    view: (links) =>
      NavigationLinksRoot(h, links, { label: "Ward", orientation: "vertical", class: "w-56" }).children(
        NavigationLinksList(h, links).children(
          NavigationLinksTitle(h, { key: "patients-title" }).children("Patients"),
          NavigationLinksItem(h, links, { key: "beds" }).children(NavigationLinksLink(h, links, { href: "#beds", active: true }).children("Beds")),
          NavigationLinksItem(h, links, { key: "handover" }).children(
            NavigationLinksLink(h, links, { href: "#handover" }).children(
              "Handover",
              NavigationLinksBadge(h).children("3", h.span.class("sr-only").children(" new"))
            )
          ),
          NavigationLinksTitle(h, { key: "team-title" }).children("Team"),
          NavigationLinksItem(h, links, { key: "rota" }).children(NavigationLinksLink(h, links, { href: "#rota" }).children("Rota")),
          NavigationLinksItem(h, links, { key: "training" }).children(NavigationLinksLink(h, links, { href: "#training" }).children("Training"))
        )
      )
  })
