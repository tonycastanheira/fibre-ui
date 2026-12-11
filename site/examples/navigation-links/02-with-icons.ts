import type { Html } from "effect/ui/html"
import { NavigationLinks } from "effect/ui/kit"
import { NavigationLinksItem, NavigationLinksLink, NavigationLinksList, NavigationLinksRoot } from "#ui/navigation-links"

export const meta = { title: "With icons, segmented", about: "An icon before each label, hidden from screen readers, on the `segmented` track." }

const pages = [
  { href: "#board", label: "Board", d: "M2.5 3.5h4v9h-4zM9.5 3.5h4v5h-4z" },
  { href: "#list", label: "List", d: "M5.5 4h8M5.5 8h8M5.5 12h8M2.5 4h.01M2.5 8h.01M2.5 12h.01" },
  { href: "#calendar", label: "Calendar", d: "M2.5 4.5h11v9h-11zM2.5 7.5h11M5.5 2.5v3M10.5 2.5v3" }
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
                h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
                  h.path.attrs({ d: page.d, fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" })
                ),
                page.label
              )
            )
          )
        )
      )
  })
