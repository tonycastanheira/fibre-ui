import { Switch, SwitchLabel } from "../../ui/switch.ts"
import type { LabelFixture } from "./fixture.ts"

// The switch is named by the caller's text in `SwitchLabel`.
export default {
  component: "switch",
  english: {},
  view: (h) => SwitchLabel(h).children(Switch(h, { props: { checked: true } }), "Lembretes")
} satisfies LabelFixture
