import { Checkbox } from "effect/ui/kit"
import { CheckboxIndicator, CheckboxLabel, CheckboxRoot } from "../../ui/checkbox.ts"
import type { LabelFixture } from "./fixture.ts"

/** No text of its own: the words beside the box are the caller's. */
export default {
  component: "checkbox",
  english: {},
  view: (h) =>
    Checkbox(h, {
      key: "fixture",
      props: { checked: true },
      view: (checkbox) => CheckboxLabel(h).children(CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)), "Lembrar")
    })
} satisfies LabelFixture
