import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "The frame of an app with signed-in screens: navigation down the left, a bar across the top, and the page beside them.",
    "A screen where the sidebar and the bar should stay put while only the page scrolls.",
    "A frame shown inside another layout, such as a preview pane, by passing `mainElement: \"div\"`."
  ],
  whenNotToUse: [
    { text: "A marketing or documentation page that scrolls as one, with no fixed navigation." },
    { text: "The navigation itself: the shell only places it.", instead: "sidebar" },
    { text: "Two areas the person should be able to resize.", instead: "resizable-panels" }
  ],
  usage: `
import { AppShell } from "#ui/app-shell"
import { Sidebar } from "#ui/sidebar"

// Give the shell a height: it fills its parent, such as \`h-dvh\`.
h.div.class("h-dvh").children(
  AppShell(h, {
    sidebar: Sidebar(h, { /* … */ }),
    header: h.span.class("font-medium").children("Projects"),
    children: ProjectsPage(h, model)
  })
)`,
  keyboard: [
    { keys: ["Tab"], action: "The first Tab into the shell shows the \"Skip to content\" link in the top corner on the start side, the left in a left-to-right page. The next Tab hides it and goes on into the sidebar." },
    { keys: ["Enter"], action: "On the skip link, moves focus to the page, past the sidebar and the bar." }
  ],
  accessibility: [
    "The page is a `<main>` landmark, so a screen reader can jump straight to it. With `mainElement: \"div\"` it is a plain `div`, for a shell inside a page that already has a `<main>`.",
    "The skip link is the shell's first element. It is visually hidden until focused, then shows with a border on the page's background.",
    "The page scrolls on its own, so it is a Tab stop (`tabindex=\"0\"`): keyboard users can scroll it with the arrow keys, and the skip link moves focus there. It shows the focus outline just inside its edge.",
    "The shell adds no other roles or names. Give the sidebar its own landmark and name, as `sidebar` does with a `nav`, and put a heading at the top of the page.",
    "The sidebar comes before the page in the reading order on every width, including when it stacks above the page."
  ],
  motion: "Nothing moves.",
  responsive: "It responds to its own width, not the window's. From 42rem wide the sidebar sits on the start side, the left in a left-to-right page and the right in a right-to-left one, with a border between it and the page; narrower, it sits above the page with a border under it, and takes the height it needs. The bar is 56px tall. The page has 16px of padding, 24px from 42rem. On a phone, a long sidebar pushes the page down: put it in a `drawer` there instead.",
  aiNotes: [
    "Its only text of its own is the skip link, \"Skip to content\". Pass `skipLabel` to translate it.",
    "`children` is required; `sidebar` and `header` are optional and leave no space when left out.",
    "The shell fills its parent's height (`h-full`). Put it in an element with a height, such as `h-dvh`, or the page won't scroll on its own.",
    "Use one shell per page. If the page already has a `<main>`, pass `mainElement: \"div\"`, and a `mainId` that isn't used elsewhere.",
    "The skip link is a `#` link to `mainId`. With a hash-based router, it changes the hash: check the router ignores it.",
    "Don't wrap `children` in another scrolling element; the page area already scrolls."
  ],
  related: ["sidebar", "page-header", "drawer", "resizable-panels"]
} satisfies Doc
