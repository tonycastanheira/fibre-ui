import { KeyboardBar, KeyboardInset } from "../../ui/virtual-keyboard.ts"
import type { LabelFixture } from "./fixture.ts"

// Layout only: what is inside is the caller's.
export default {
  component: "virtual-keyboard",
  english: {},
  view: (h) => KeyboardInset(h).children(KeyboardBar(h).children(h.button.attr("type", "button").children("Enviar")))
} satisfies LabelFixture
