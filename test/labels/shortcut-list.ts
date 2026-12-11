import { ShortcutList, shortcutListLabels } from "../../ui/shortcut-list.ts"
import type { LabelFixture } from "./fixture.ts"

const groups = [{ title: "Editing", shortcuts: [{ action: "Bold", keys: ["Mod", "Alt", "Shift", "B"] }] }]

export default {
  component: "shortcut-list",
  english: shortcutListLabels,
  view: (h, labels) =>
    h.div.children(
      ShortcutList(h, { groups, mac: true, labels }),
      ShortcutList(h, { groups, mac: false, labels })
    )
} satisfies LabelFixture
