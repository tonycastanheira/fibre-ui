import { Sidebar, sidebarLabels } from "../../ui/sidebar.ts"
import { type LabelFixture, noop } from "./fixture.ts"

const groups = [{ title: "Learn", items: [{ id: "home", label: "Home", href: "/", badge: "3" }] }]

export default {
  component: "sidebar",
  english: sidebarLabels,
  view: (h, labels) =>
    h.div.children(
      Sidebar(h, { label: "Main", groups, current: "home", collapsed: false, onToggle: noop, labels }),
      Sidebar(h, { label: "Second", groups, current: "home", collapsed: true, onToggle: noop, labels })
    )
} satisfies LabelFixture
