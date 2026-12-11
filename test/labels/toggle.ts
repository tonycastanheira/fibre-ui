import { Toggle } from "../../ui/toggle.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// Its name is the caller's.
export default {
  component: "toggle",
  english: {},
  view: (h) => Toggle(h, { props: { pressed: true }, onToggle: () => noop }).attr("aria-label", "Negrito")
} satisfies LabelFixture
