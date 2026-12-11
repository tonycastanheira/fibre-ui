import type { Html } from "effect/ui/html"
import { NavigationMenu } from "effect/ui/kit"
import { NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuRoot } from "#ui/navigation-menu"

export const meta = { title: "Links only", about: "With no panels it is a plain row of links; `active` marks the current page with `aria-current` and a brand bar." }

const pages = [
  { href: "#overview", label: "Overview" },
  { href: "#wards", label: "Wards" },
  { href: "#staff", label: "Staff" },
  { href: "#reports", label: "Reports" }
]

export default <Msg>(h: Html.H<Msg>) =>
  NavigationMenu(h, {
    key: "example-navigation-menu-links",
    props: { value: null },
    view: (nav) =>
      NavigationMenuRoot(h, nav, { label: "Site sections" }).children(
        NavigationMenuList(h, nav).children(
          ...pages.map((page) =>
            NavigationMenuItem(h, nav, { key: page.href }).children(
              NavigationMenuLink(h, nav, { href: page.href, active: page.label === "Wards" }).children(page.label)
            )
          )
        )
      )
  })
