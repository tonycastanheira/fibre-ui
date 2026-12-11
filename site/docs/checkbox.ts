import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A single yes-or-no choice in a form that is saved later, such as \"Email me about product updates\".",
    "Agreeing to something before going on, such as accepting the terms.",
    "One option of a list where any number can be picked, drawn inside a `CheckboxGroup`."
  ],
  whenNotToUse: [
    { text: "A setting that takes effect at once, with no Save.", instead: "switch" },
    { text: "Several related options under one heading.", instead: "checkbox-group" },
    { text: "Picking exactly one of several options.", instead: "radio-group" },
    { text: "A pressed state on a toolbar button.", instead: "toggle" }
  ],
  usage: `
import { Checkbox } from "effect/ui/kit"
import { CheckboxIndicator, CheckboxLabel, CheckboxRoot } from "#ui/checkbox"

// In the model: \`updates: Schema.Boolean\`.
// In the messages: \`ToggledUpdates: { checked: Schema.Boolean }\`.
Checkbox(h, {
  key: "updates",
  props: { checked: model.updates, name: "updates" },
  onEmit: { Toggled: ({ checked }) => Msg.ToggledUpdates({ checked }) },
  view: (checkbox) =>
    CheckboxLabel(h).children(
      CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)),
      "Email me about product updates"
    )
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the checkbox. A disabled checkbox is skipped; a read-only one is not." },
    { keys: ["Space"], action: "Ticks or unticks it. Nothing happens while it is disabled or read-only." },
    { keys: ["Enter"], action: "Does nothing, as with a native checkbox, so it can't submit a form by accident." }
  ],
  accessibility: [
    "The box is a `button` with `role=\"checkbox\"` and `aria-checked`, which is `\"mixed\"` while indeterminate. A screen reader says \"Email me about product updates, checkbox, checked\".",
    "Naming it is the app's job: put it inside `CheckboxLabel` with its text, as in the example, or point a label at its `id`, or draw it on a `Field`'s control. A click on the label ticks it.",
    "Ticked is shown by a drawn tick on a filled box, and indeterminate by a dash, not by colour alone. Invalid, with `aria-invalid` from a `Field`, the border turns the destructive colour.",
    "`readOnly` sets `aria-readonly` and keeps it focusable. `required` sets `aria-required`, and an unticked required checkbox blocks the form's submission.",
    "Disabled dims the box to 50% and greys the label inside `CheckboxLabel`. Say why it's disabled in nearby text.",
    "Focus shows the theme's 2px ring outline around the box."
  ],
  motion: "The box's border and fill change colour over 150ms. The tick appears at once. With `prefers-reduced-motion: reduce`, the change is instant.",
  responsive: "The box is 16px square, and its press area reaches 24px square around it. Inside `CheckboxLabel`, the label text is part of the click target, so tapping the words ticks it too. On touch screens, always use a label around it, and leave space between rows.",
  aiNotes: [
    "It has no words of its own, so no `labels`: the text beside the box is yours, in whatever language the page is.",
    "`checked` is controlled: store `checked` from `Toggled` and pass it back, or the box won't change.",
    "Always put `CheckboxIndicator` inside `CheckboxRoot`; it hides itself while unticked.",
    "Always give it a name, with `CheckboxLabel` around it or a `Field`. Don't use a bare `CheckboxRoot`.",
    "When you set `indeterminate`, clear it when storing the next `Toggled`: a click emits the opposite of `checked`, not of the dash.",
    "Set `name` in `props` for it to submit with a form; a ticked box submits `value`, `\"on\"` by default.",
    "For several related checkboxes, use `checkbox-group` rather than separate booleans that must stay in step."
  ],
  related: ["checkbox-group", "switch", "radio-group", "field"]
} satisfies Doc
