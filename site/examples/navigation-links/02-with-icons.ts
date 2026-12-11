import type { Html } from "effect/ui/html"
import { NavigationLinks } from "effect/ui/kit"
import { Calendar, Kanban, List } from "lucide"
import { Icon } from "#ui/icon"
import { NavigationLinksItem, NavigationLinksLink, NavigationLinksList, NavigationLinksRoot } from "#ui/navigation-links"

export const meta = { title: "With icons, segmented", about: "An icon before each label, hidden from screen readers, on the `segmented` track." }

const pages = [
  { href: "#board", label: "Board", icon: Kanban },
  { href: "#list", label: "List", icon: List },
  { href: "#calendar", label: "Calendar", icon: Calendar }
]

export default <Msg>(h: Html.H<Msg>) =>
  NavigationLinks(h, {
    key: "example-navigation-links-icons",
    view: (links) =>
      NavigationLinksRoot(h, links, { label: "Project views", variant: "segmented" }).children(
        NavigationLinksList(h, links).children(
          ...pages.map((page) =>
            NavigationLinksItem(h, links, { key: page.href }).children(
              NavigationLinksLink(h, links, { href: page.href, active: page.label === "Board", class: "[&_svg]:size-4" }).children(
                Icon(h, { icon: page.icon }),
                page.label
              )
            )
          )
        )
      )
  })
