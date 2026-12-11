import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A row or column of links to the pages of one section, with the page being shown marked as current.",
    "A sidebar's list of pages, with headings between groups of links.",
    "Links that look like tabs but each go to their own URL, with `variant: \"segmented\"`."
  ],
  whenNotToUse: [
    { text: "Top-level links where some open a panel of more links.", instead: "navigation-menu" },
    { text: "Switching panels on one page without changing the URL.", instead: "tabs" },
    { text: "Showing where a page sits in a hierarchy.", instead: "breadcrumb" },
    { text: "An app's whole side navigation, with collapsing and a header.", instead: "sidebar" },
    { text: "Links to headings further down the same page.", instead: "table-of-contents" }
  ],
  usage: `
import { NavigationLinks } from "effect/ui/kit"
import { NavigationLinksItem, NavigationLinksLink, NavigationLinksList, NavigationLinksRoot } from "#ui/navigation-links"

// In the model: \`path: Schema.String\`, from the router.
const pages = [
  { path: "/overview", label: "Overview" },
  { path: "/members", label: "Members" },
  { path: "/settings", label: "Settings" }
]
NavigationLinks(h, {
  view: (links) =>
    NavigationLinksRoot(h, links, { label: "Workspace" }).children(
      NavigationLinksList(h, links).children(
        ...pages.map((page) =>
          NavigationLinksItem(h, links, { key: page.path }).children(
            NavigationLinksLink(h, links, { href: page.path, active: page.path === model.path }).children(page.label)
          )
        )
      )
    )
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to the next link. Every link is a Tab stop." },
    { keys: ["ArrowRight"], action: "In a horizontal list, moves focus to the next link. It stops at the last link and doesn't wrap. `ArrowLeft` moves to the previous link." },
    { keys: ["ArrowDown"], action: "In a vertical list, moves focus to the next link, stopping at the last. `ArrowUp` moves to the previous link." },
    { keys: ["Enter"], action: "Follows the focused link, as on any link." }
  ],
  accessibility: [
    "It's a `<nav>` landmark named by `label`, holding a list of links. A screen reader says \"Workspace, navigation, list, 3 items\".",
    "The active link has `aria-current=\"page\"`, so it's read as \"Overview, current page, link\". It is also drawn with a filled background, or raised on the track with `segmented`, as well as stronger text.",
    "The arrow keys only move focus; they don't follow a link. They skip links with `aria-disabled=\"true\"`. In a right-to-left layout, `ArrowLeft` and `ArrowRight` swap.",
    "`disabled` marks a link `aria-disabled=\"true\"`, fades it and ignores the pointer, but it keeps its `href`: it stays a Tab stop and `Enter` still follows it. Handle that in your click handler, or better, leave the link out.",
    "`NavigationLinksTitle` is an `<li>` with `role=\"presentation\"`, so it's read as plain text, not as a heading or an item. Its words aren't part of the links' names.",
    "A `NavigationLinksBadge` is read as part of its link's name, such as \"Inbox 3\". Add hidden words, such as \"unread\", when the number alone is unclear.",
    "Focus shows the base focus outline around the link."
  ],
  motion: "A link's background and colour change over 150ms on hover and when it becomes active. With `prefers-reduced-motion: reduce`, Fibre's base styles make the change instant.",
  responsive: "A horizontal list stays on one line and doesn't wrap, so on a narrow screen it overflows its container. Use `orientation: \"vertical\"` there, or put it in a box that scrolls sideways. Links are 32px tall, 28px with `segmented`, and as wide as their text with 12px of padding each side.",
  aiNotes: [
    "`label` is required on `NavigationLinksRoot`. It names the landmark; make it different from the page's other navigations.",
    "For a vertical list, pass `orientation: \"vertical\"` both to `NavigationLinksRoot` and to the kit's props, `props: { orientation: \"vertical\" }`. The root's option sets the layout; the kit's sets the arrow keys.",
    "Mark exactly one link `active`, from the current route. It doesn't change on its own.",
    "Give each `NavigationLinksItem` a `key`, such as the path.",
    "Don't use it for tabs that switch panels on one page: links must go somewhere.",
    "`NavigationLinksTitle` goes between items in a vertical list, with its own `key`."
  ],
  related: ["navigation-menu", "sidebar", "tabs", "breadcrumb"],
  options: {
    NavigationLinksRoot: {
      label: "The landmark's accessible name, such as \"Workspace\". Required.",
      orientation: "Lays the links out in a row, `horizontal`, or a column, `vertical`. Pass the same to the kit's `orientation` prop, which sets the arrow keys. `horizontal` when left out.",
      variant: "`default` shows the links on the page's background; `segmented` puts them on a muted track, with the active one raised. `default` when left out."
    },
    NavigationLinksItem: {
      key: "A key for the `<li>`, unique among the items, such as the link's path."
    },
    NavigationLinksLink: {
      href: "The URL the link goes to.",
      active: "Marks the link to the page being shown, with `aria-current=\"page\"` and a filled background.",
      disabled: "Sets `aria-disabled=\"true\"`, fades the link and ignores the pointer. The arrow keys skip it, but it keeps its `href`, so Tab reaches it and `Enter` still follows it."
    },
    NavigationLinksTitle: {
      key: "A key for the `<li>`, unique among the items."
    }
  }
} satisfies Doc
