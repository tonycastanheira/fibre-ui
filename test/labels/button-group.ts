import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "../../ui/button-group.ts"
import type { LabelFixture } from "./fixture.ts"

// The group has no text of its own: its name and its buttons are the caller's.
export default {
  component: "button-group",
  english: {},
  view: (h) =>
    ButtonGroup(h, { label: "Ações" }).children(
      h.button.children("Arquivar"),
      ButtonGroupSeparator(h),
      ButtonGroupText(h).children("Página 2 de 8")
    )
} satisfies LabelFixture
