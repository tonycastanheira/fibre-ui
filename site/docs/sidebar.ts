import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "An app's main navigation down the side, with more links than fit across the top.",
    "Navigation that people can collapse to icons, to give the page more room."
  ],
  whenNotToUse: [
    { text: "A few top-level links across the top of a site.", instead: "navigation-menu" },
    { text: "Navigation on a phone.", instead: "drawer" },
    { text: "The headings of one long page.", instead: "table-of-contents" },
    { text: "Where the current page sits in a hierarchy.", instead: "breadcrumb" }
  ],
  usage: `
import { File, House } from "lucide"
import { Icon } from "#ui/icon"
import { Sidebar } from "#ui/sidebar"

// In the model: \`collapsed: Schema.Boolean\`.
// In the messages: \`Collapsed: {}\`, which flips \`collapsed\`.
Sidebar(h, {
  label: "Main",
  collapsed: model.collapsed,
  onToggle: Msg.Collapsed(),
  current: "files",
  header: h.span.children("Workspace"),
  groups: [{
    title: "Project",
    items: [
      { id: "home", label: "Home", href: "/", icon: Icon(h, { icon: House }) },
      { id: "files", label: "Files", href: "/files", badge: "8", icon: Icon(h, { icon: File }) }
    ]
  }]
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to the collapse button, then through each link in order. It has no arrow-key handling of its own." },
    { keys: ["Enter"], action: "Follows the focused link, or presses the collapse button. `Space` also presses the button." }
  ],
  accessibility: [
    "It is a `nav` landmark named by `label`, so a screen reader can list it and jump to it, such as \"Main, navigation\".",
    "The current page's link has `aria-current=\"page\"`, so a screen reader says \"current page\". On screen it has a background and bolder text, not only a colour.",
    "Each group's links are a list, named by the group's title when it has one.",
    "Each group's list has `role=\"list\"`, so Safari keeps the list semantics that `list-style: none` would otherwise drop.",
    "The collapse button is named \"Collapse sidebar\" or \"Expand sidebar\" (or `collapseLabel` and `expandLabel`), with `aria-expanded`, and `aria-controls` points at the links it shows and hides.",
    "Collapsed, each link keeps its name for screen readers in hidden text. Its name shows as a tooltip on hover, and as a label beside the link while the link has keyboard focus, so someone tabbing through the icons sees where each one goes. Group titles are hidden.",
    "Badges are read as part of the link, such as \"Files 8\", expanded or collapsed. Collapsed, the number is hidden text and a dot on the icon shows there is one. If a number needs explaining, say so in the label.",
    "Keep each icon hidden from screen readers: the label is its name, and the sidebar doesn't hide icons for you. `Icon` is hidden already; give any other icon `aria-hidden=\"true\"`."
  ],
  motion: "It widens or narrows over 150ms as it expands or collapses. With `prefers-reduced-motion: reduce`, it changes size instantly.",
  responsive: "It is 240px wide, or 56px collapsed, and as tall as its container; the links scroll when they don't fit. Each link is 32px tall. It doesn't adapt to a phone by itself: put it in a `drawer` on small screens.",
  aiNotes: [
    "For another language pass `labels: { collapse, expand }`, the collapse button's names. `sidebarLabels` holds the English; `collapseLabel` and `expandLabel` still work and win over it.",
    "`label`, `groups`, `collapsed` and `onToggle` are required. It holds no state: keep `collapsed` in the model and flip it on `onToggle`.",
    "`current` is an item's `id`, not its `href`.",
    "`label` must be unique on the page: the element's id is made from it.",
    "Give every item an `icon` if the sidebar can collapse; collapsed, an item with none shows nothing.",
    "Put it in a container with a height, such as the app shell's side column: it fills the height it's given."
  ],
  related: ["app-shell", "drawer", "navigation-menu", "navigation-links", "breadcrumb"]
} satisfies Doc
