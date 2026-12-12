import { Kbd, KbdGroup } from "../../ui/kbd.ts"
import type { LabelFixture } from "./fixture.ts"

// No text of its own: every key comes from the caller.
export default {
  component: "kbd",
  english: {},
  view: (h) => h.p.children(Kbd(h).children("Esc"), KbdGroup(h, { keys: ["Ctrl", "K"] }))
} satisfies LabelFixture
