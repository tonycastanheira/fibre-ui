import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A choice where each option needs a sentence or a price to choose well, such as a plan or a delivery speed.",
    "Two to six options that should all be seen side by side.",
    "A form step whose answer is one of a few options, picked and sent later."
  ],
  whenNotToUse: [
    { text: "Short, one-word options that switch a view at once.", instead: "segmented-control" },
    { text: "Plain options that need no description.", instead: "radio-group" },
    { text: "Picking more than one.", instead: "checkbox-group" },
    { text: "Many options, or a long list.", instead: "select" },
    { text: "Plans with prices and feature lists on a pricing page.", instead: "pricing-table" }
  ],
  usage: `
import { ChoiceCards } from "#ui/choice-cards"

// In the model: \`delivery: Schema.NullOr(Schema.String)\`.
// In the messages: \`DeliveryPicked: { value: Schema.String }\`.
ChoiceCards(h, {
  key: "delivery",
  label: "Delivery",
  value: model.delivery,
  columns: 3,
  items: [
    { value: "standard", title: "Standard", description: "4 to 6 working days", meta: "Free" },
    { value: "express", title: "Express", description: "1 to 2 working days", meta: "€9" },
    { value: "pickup", title: "Pick up", description: "From a store near you, tomorrow", meta: "Free" }
  ],
  onPick: (value) => Msg.DeliveryPicked({ value })
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to one card in the group, the picked one if there is one, then out of the group. The other cards are not Tab stops." },
    { keys: ["ArrowDown"], action: "Moves to the next card and picks it, wrapping to the first. `ArrowRight` does the same." },
    { keys: ["ArrowUp"], action: "Moves to the previous card and picks it, wrapping to the last. `ArrowLeft` does the same." },
    { keys: ["Space"], action: "Picks the focused card. `Enter` does nothing, so it can't submit a form by accident." }
  ],
  accessibility: [
    "It's the kit's `RadioGroup`: a `radiogroup` named by `label`, and each card a `radio` button. The title is its name and the description and `meta` its description, so a screen reader says \"Express, radio button, not checked, 1 to 2 working days €9\".",
    "The picked card has a brand border, a ring, a tinted background and a filled dot in its corner, so it's not marked by colour alone.",
    "Arrow keys pick as they move, as in any radio group. Disabled cards are skipped by the arrow keys and drawn at half opacity; say why one is disabled in its description.",
    "In a right-to-left layout, `ArrowLeft` and `ArrowRight` swap.",
    "Each card's title and description have ids made from `id`, `key` or the label's words. Two groups with the same label on one page need different `id`s or `key`s.",
    "`label` is required and not shown. If there's a visible question above the cards, use the same words."
  ],
  motion: "The border and background change colour over 150ms, and the dot in the corner grows in over 150ms when a card is picked. With `prefers-reduced-motion: reduce`, both changes are instant.",
  responsive: "Below the `sm` breakpoint the cards stack in one column. From `sm` up they sit in `columns` columns, 2 by default. The whole card is the target, so it is easy to tap.",
  aiNotes: [
    "It has no words of its own, so no `labels`: the group's name and every card's words are yours.",
    "`label`, `value`, `items` and `onPick` are required. `value` is `null` until something is picked.",
    "Keep `value` in the model and update it from `onPick`. It is controlled: it doesn't change on its own.",
    "Pass a `key` when a view has more than one, and `name` to submit the value with a form.",
    "Keep `description` to a sentence. Put a price or a short fact in `meta`; it can be any content but is read as part of the description, so don't put buttons or links in it.",
    "Don't put interactive content inside a card: the whole card is one button."
  ],
  related: ["radio-group", "segmented-control", "checkbox-group", "select", "pricing-table"]
} satisfies Doc
