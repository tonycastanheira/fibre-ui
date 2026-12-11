import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A page deep in a hierarchy, such as a file in a folder in a project, where people need to see where they are and go up a level.",
    "Pages reached from search or a link, where the trail is the quickest way back to the section they belong to."
  ],
  whenNotToUse: [
    { text: "A flat site with one or two levels, where the main navigation already shows where you are.", instead: "navigation-links" },
    { text: "The steps of a task done in order, such as a checkout.", instead: "stepper" },
    { text: "Moving between views of the same page.", instead: "tabs" },
    { text: "The history of pages someone visited. A breadcrumb shows the hierarchy, not the path taken." }
  ],
  usage: `
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "#ui/breadcrumb"

Breadcrumb(h).children(
  BreadcrumbList(h).children(
    BreadcrumbItem(h).children(BreadcrumbLink(h, { href: "/" }).children("Home")),
    BreadcrumbSeparator(h),
    BreadcrumbItem(h).children(BreadcrumbLink(h, { href: "/projects" }).children("Projects")),
    BreadcrumbSeparator(h),
    BreadcrumbItem(h).children(BreadcrumbPage(h).children("Website redesign"))
  )
)`,
  keyboard: [],
  accessibility: [
    "It's a `<nav>` landmark named by `label`, \"Breadcrumb\" by default, holding an ordered list. A screen reader says \"Breadcrumb, navigation, list, 3 items\" and reads each link in turn.",
    "It takes no keys of its own. Each `BreadcrumbLink` is an ordinary link, so Tab reaches it and Enter follows it.",
    "`BreadcrumbPage` has `aria-current=\"page\"` and isn't a link, so the current page is announced as current and isn't a Tab stop.",
    "Separators are list items with `role=\"presentation\"` and `aria-hidden=\"true\"`, so they aren't read or counted. Neither is `BreadcrumbEllipsis`.",
    "Links are muted and not underlined; the current page is bolder and in the full text colour, so it doesn't rely on colour alone. Focus shows a ring around the link.",
    "If you shorten the trail with `BreadcrumbEllipsis`, put it inside a menu trigger with a name such as \"Show hidden levels\". On its own it is hidden from screen readers, and the levels it stands for can't be reached.",
    "Use `label` to rename the landmark when the page has another navigation called \"Breadcrumb\", or when the page's language isn't English."
  ],
  motion: "A link's colour changes over 150ms on hover. With `prefers-reduced-motion: reduce`, Fibre's base styles make the change instant.",
  responsive: "The list wraps onto more lines on a narrow screen, and long titles break between words. Links are only as tall as their 13px text, so on touch screens keep the trail short or leave out middle levels with `BreadcrumbEllipsis` in a menu.",
  aiNotes: [
    "`BreadcrumbLink` needs `href`. Use a real URL, so the link opens in a new tab and works without script.",
    "The last item is always `BreadcrumbPage`, never a link.",
    "Put a `BreadcrumbSeparator` between items, not inside them. It's an `<li>` of its own.",
    "Left empty, `BreadcrumbSeparator` draws a chevron. Give it children only for another mark, such as `\"/\"`.",
    "Don't put the breadcrumb inside another `<nav>`: it's a landmark already.",
    "Use the same words as each page's own heading, so people recognise where a link goes."
  ],
  related: ["navigation-links", "page-header", "menu", "navigation-menu"],
  options: {
    Breadcrumb: {
      label: "The landmark's accessible name. \"Breadcrumb\" when left out."
    },
    BreadcrumbLink: {
      href: "The URL of the level above the current page."
    }
  }
} satisfies Doc
