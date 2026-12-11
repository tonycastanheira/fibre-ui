import { Button } from "../../ui/button.ts"
import type { LabelFixture } from "./fixture.ts"

// The button has no text of its own, not even while loading: the label is the caller's.
export default {
  component: "button",
  english: {},
  view: (h) => h.div.children(Button(h).children("Guardar"), Button(h, { loading: true }).children("A guardar"))
} satisfies LabelFixture
