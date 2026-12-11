import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Picking exactly one of two to six options in a form, where people should read every option before choosing.",
    "Options that each need a few words of explanation beside them, such as plans with their prices.",
    "A choice that takes effect when the form is saved, not at once."
  ],
  whenNotToUse: [
    { text: "Picking any number of options.", instead: "checkbox-group" },
    { text: "More than six options, or a long list people search.", instead: "select" },
    { text: "Switching a view at once, with no Save.", instead: "segmented-control" },
    { text: "Options that need a heading and a sentence each, drawn as cards.", instead: "choice-cards" },
    { text: "Turning one setting on or off.", instead: "switch" }
  ],
  usage: `
import { RadioGroup } from "effect/ui/kit"
import { RadioGroupIndicator, RadioGroupLabel, RadioGroupLegend, RadioGroupRadio, RadioGroupRoot } from "#ui/radio-group"

// In the model: \`plan: Schema.NullOr(Schema.String)\`.
// In the messages: \`PickedPlan: { value: Schema.String }\`.
const plans = [
  { value: "starter", label: "Starter" },
  { value: "team", label: "Team" }
]
h.div.children(
  RadioGroupLegend(h).attr("id", "plan-legend").children("Plan"),
  RadioGroup(h, {
    props: { value: model.plan, items: plans.map(({ value }) => ({ value })), name: "plan" },
    onEmit: { Picked: ({ value }) => Msg.PickedPlan({ value }) },
    view: (group) =>
      RadioGroupRoot(h, group).attr("aria-labelledby", "plan-legend").children(
        ...plans.map(({ value, label }) =>
          RadioGroupLabel(h).key(value).children(
            RadioGroupRadio(h, group, { value }).children(RadioGroupIndicator(h, group, { value })),
            label
          )
        )
      )
  })
)`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the picked radio, or to the first enabled one when none is picked, then out of the group. The other radios are not Tab stops." },
    { keys: ["ArrowDown"], action: "Moves to the next enabled radio and picks it, wrapping to the first. `ArrowRight` does the same." },
    { keys: ["ArrowUp"], action: "Moves to the previous enabled radio and picks it, wrapping to the last. `ArrowLeft` does the same." },
    { keys: ["Space"], action: "Picks the focused radio. `Enter` does nothing, so it can't submit the form by accident." }
  ],
  accessibility: [
    "The root is a `radiogroup` and each radio a `button` with `role=\"radio\"` and `aria-checked`. Named by the legend and the labels, a screen reader says \"Plan, radio group, Team, radio button, checked, 2 of 3\".",
    "The group has no name until you give it one. Give `RadioGroupLegend` an `id` and chain the same id as `aria-labelledby` on `RadioGroupRoot`, or use a `Field`'s `field.group` and `field.legend`.",
    "Name each radio by wrapping it in `RadioGroupLabel` with its text, so a press on the text picks it too.",
    "The picked radio has a brand-coloured border and a dot inside, so the dot, not colour alone, shows which one is picked. Focus shows the base focus outline around the radio.",
    "A disabled radio is a native disabled button: it fades, its label turns muted, and the arrow keys skip it. Say why it's unavailable in its label or nearby.",
    "With `invalid`, the root has `aria-invalid=\"true\"` and every radio's border turns the destructive colour. Show the error in words too, such as with a `Field`'s error.",
    "In a right-to-left layout, `ArrowLeft` and `ArrowRight` swap."
  ],
  motion: "The dot scales in when a radio is picked and out when it's unpicked, over 150ms; the border colour changes over 150ms. With `prefers-reduced-motion: reduce`, Fibre's base styles make both instant.",
  responsive: "The radio itself is 16px, so wrap it in `RadioGroupLabel`: then the whole label is the target, which helps on touch screens. `orientation: \"vertical\"`, the default, stacks the options 10px apart; `horizontal` puts them in a row that wraps onto more lines when it runs out of room.",
  aiNotes: [
    "The kit's `value` and `items` props are required. `value` is `null` when nothing is picked; store the `value` from `Picked` and pass it back.",
    "Every `value` passed to `RadioGroupRadio` and `RadioGroupIndicator` must be in `items`, or the render fails.",
    "`items` hold only `value`, `disabled` and `readOnly`. Keep the labels in your own list and draw them inside `RadioGroupLabel`.",
    "`orientation` only changes the layout. The arrow keys move the same way in both.",
    "Give the group a name: `aria-labelledby` pointing at `RadioGroupLegend`'s id.",
    "Pass `name` for the picked value to be submitted with a form, and `required` to block submission while nothing is picked."
  ],
  related: ["segmented-control", "choice-cards", "checkbox-group", "select"],
  options: {
    RadioGroupRoot: {
      orientation: "How the radios are laid out: `vertical`, a column, or `horizontal`, a row that wraps. The arrow keys work the same in both. `vertical` when left out."
    },
    RadioGroupRadio: {
      value: "The `value` of this radio's entry in the group's `items`."
    },
    RadioGroupIndicator: {
      value: "The same `value` as the radio it sits in."
    }
  }
} satisfies Doc
