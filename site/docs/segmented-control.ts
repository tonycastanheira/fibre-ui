import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Switching between two to five views of the same content, such as list, board and calendar.",
    "A setting with a few short, exclusive values that people change often and should see at a glance, such as a chart's range: 7 days, 30 days, 90 days.",
    "A toolbar where the choice takes effect at once, with no Save."
  ],
  whenNotToUse: [
    { text: "Moving between sections that each have their own content and heading.", instead: "tabs" },
    { text: "A choice in a form that's submitted later, where people read each option before picking.", instead: "radio-group" },
    { text: "More than five options, or labels longer than a word or two.", instead: "select" },
    { text: "Turning one thing on or off.", instead: "switch" }
  ],
  usage: `
import { SegmentedControl } from "#ui/segmented-control"

// In the model: \`view: Schema.Literals(["list", "board", "calendar"])\`.
// In the messages: \`ViewPicked: { value: Schema.String }\`.
SegmentedControl(h, {
  label: "View",
  value: model.view,
  items: [
    { value: "list", label: "List" },
    { value: "board", label: "Board" },
    { value: "calendar", label: "Calendar" }
  ],
  onPick: (value) => Msg.ViewPicked({ value })
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the picked segment, then out of the group. The other segments are not Tab stops." },
    { keys: ["ArrowRight"], action: "Picks the next segment, wrapping to the first. `ArrowDown` does the same." },
    { keys: ["ArrowLeft"], action: "Picks the previous segment, wrapping to the last. `ArrowUp` does the same." },
    { keys: ["Space"], action: "Picks the focused segment, if it isn't already. `Enter` does nothing, so it can't submit a form by accident." }
  ],
  accessibility: [
    "It's a `radiogroup` of `radio` buttons, named by `label`, so a screen reader says \"View, radio group, List, radio button, checked, 1 of 3\".",
    "Arrow keys pick as they move, as a radio group does. That suits a view switch, which is cheap to undo. If a change is slow or costly, use a radio group in a form with a Save button instead.",
    "The picked segment is marked by its raised background and stronger text, not colour alone, and both meet 3:1 against the track in every theme.",
    "Disabled segments stay in the reading order but are skipped by the arrow keys. Say why one is disabled in nearby text.",
    "In a right-to-left layout, `ArrowLeft` and `ArrowRight` swap, so they still follow the reading direction.",
    "`label` is required and not shown. If there's a visible heading for the group, use the same words."
  ],
  motion: "The picked segment's background changes colour over 150ms. With `prefers-reduced-motion: reduce`, the change is instant.",
  responsive: "It never wraps. On a narrow screen it scrolls sideways inside its own border, so keep labels short. Each segment is 34px tall by default and 28px at `size: \"sm\"`; on touch screens, prefer the default size.",
  aiNotes: [
    "`label`, `value`, `items` and `onPick` are all required. `label` is for screen readers, not a heading.",
    "Keep `value` in the model and update it from `onPick`. It is controlled: it doesn't change on its own.",
    "Pass a `key` when a view has more than one segmented control.",
    "Don't use it for navigation between pages: use links or `tabs`.",
    "Use an `icon` only next to a label, never on its own; the label is what's read out."
  ],
  related: ["tabs", "toggle-group", "radio-group", "choice-cards"]
} satisfies Doc
