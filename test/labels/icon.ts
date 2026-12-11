import { Bell } from "lucide"
import { Icon } from "../../ui/icon.ts"
import type { LabelFixture } from "./fixture.ts"

// No text of its own: a standing-alone icon's name is the caller's `label`.
export default {
  component: "icon",
  english: {},
  view: (h) => h.div.children(Icon(h, { icon: Bell }), Icon(h, { icon: Bell, label: "Aviso" }))
} satisfies LabelFixture
