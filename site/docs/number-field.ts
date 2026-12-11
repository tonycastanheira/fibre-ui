import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Entering a count or an amount that people may type or nudge up and down, such as nurses on a shift or items in a basket.",
    "A number with a range and a step, such as 0 to 40 in steps of 1, or a price in steps of 0.05.",
    "A number formatted for a locale, such as a currency or a percentage, that is still stored as a plain number."
  ],
  whenNotToUse: [
    { text: "Picking a rough value along a range, where the exact number matters less than its position.", instead: "slider" },
    { text: "Digits that aren't a quantity, such as a phone number, a card number or a code.", instead: "input" },
    { text: "A one-time code split into boxes.", instead: "otp-field" },
    { text: "A value shown but never edited.", instead: "meter" }
  ],
  usage: `
import { Field, NumberField } from "effect/ui/kit"
import { FieldLabel } from "#ui/field"
import {
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldRoot
} from "#ui/number-field"

// In the model: \`nurses: Schema.NullOr(Schema.Number)\`.
// In the messages: \`UpdatedNurses: { value: Schema.NullOr(Schema.Number) }\`.
Field(h, {
  view: (field) =>
    NumberField(h, {
      props: { value: model.nurses, min: 0, max: 40, disabled: field.disabled },
      onEmit: {
        Updated: ({ value }) => Msg.UpdatedNurses({ value }),
        Committed: () => undefined
      },
      view: (numberField) =>
        NumberFieldRoot(h, numberField, { element: field.root(h.div) }).children(
          FieldLabel(h, field).children("Nurses on the night shift"),
          NumberFieldGroup(h, numberField).children(
            NumberFieldDecrement(h, numberField),
            NumberFieldInput(h, numberField, { element: field.control(h.input) }),
            NumberFieldIncrement(h, numberField)
          )
        )
    })
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the input. The plus and minus buttons are not Tab stops: the arrow keys do their job." },
    { keys: ["ArrowUp"], action: "Adds `step`, 1 by default, without going past `max`." },
    { keys: ["ArrowDown"], action: "Takes away `step`, without going below `min`." },
    { keys: ["Shift+ArrowUp"], action: "Adds `largeStep`, 10 by default. `Shift+ArrowDown` takes it away." },
    { keys: ["Alt+ArrowUp"], action: "Adds `smallStep`, 0.1 by default. `Alt+ArrowDown` takes it away." },
    { keys: ["Home"], action: "Goes to `min`, when it is set. `End` goes to `max`, when it is set." }
  ],
  accessibility: [
    "The input is a text `input`, so a screen reader says its label, \"edit text\", and the number as it is shown, such as \"6\" or \"€1,234.50\".",
    "It has no label of its own. Draw it with `field.control` and a `FieldLabel`, as in the example, or give the input an `id` and point a `NumberFieldLabel` at it with `for`.",
    "The minus and plus buttons are drawn with lines and have no text. The kit names them \"Decrease\" and \"Increase\" and points them at the input with `aria-controls`. Set `aria-label` on them to translate those names.",
    "The input and buttons sit in an element with `role=\"group\"`. At a bound, the button for that direction greys out but stays in place, so a held press isn't lost.",
    "Only characters the locale can write in a number can be typed. Other keys are refused silently, so say in a `FieldDescription` what is expected when it isn't obvious.",
    "A `Field` marked `invalid` writes `aria-invalid` on the input, which turns the group's border red. Also show an error message, so the state doesn't rely on colour.",
    "Focus inside the group darkens its border and adds a soft ring around the whole group."
  ],
  motion: "The group's border and ring change over 150ms when focused, and the buttons' backgrounds over 150ms on hover. Holding a button repeats the step after 400ms, every 60ms. With `prefers-reduced-motion: reduce`, Fibre UI's base styles cut the colour changes to near zero; the repeat timing is behaviour, not animation, and stays.",
  responsive: "The group is 34px tall; the input is 88px wide and each button 32px, so the whole control is about 152px wide and doesn't shrink. On a phone, the input asks for a numeric keypad; on iOS, where that keypad has no minus key, it asks for the text keyboard if the range allows negative numbers. A tap on a button steps once, and a touch that scrolls the page steps nothing. The stacked steppers (`NumberFieldSteppers`) are 24px wide and half the height each, too small for touch: use the default buttons on touch screens.",
  aiNotes: [
    "`value` is required and controlled: a number or `null` for empty. Store the `value` from `Updated`, which arrives while typing and on each step.",
    "`onEmit` must handle both `Updated` and `Committed`. Use `Committed` to save once the person is done; return `undefined` from it if there's nothing to do.",
    "Inside a `Field`, pass `element: field.root(h.div)` to `NumberFieldRoot` and `element: field.control(h.input)` to `NumberFieldInput`, and `disabled: field.disabled` in the props.",
    "For `variant: \"stacked\"` on `NumberFieldGroup`, put the input first and `NumberFieldSteppers` after it, not the separate buttons.",
    "Pass `locale` when rendering on a server, and `format` (an `Intl.NumberFormat` options object) for currency, units or percentages. The stored value stays a plain number.",
    "`NumberFieldScrubArea` changes the value by dragging. It isn't reachable by keyboard, so never make it the only way to change the value."
  ],
  related: ["slider", "input", "field", "otp-field"],
  options: {
    NumberFieldRoot: {
      element: "The element to use as the root, such as `field.root(h.div)` when the number field is a `Field`. `h.div` when left out."
    },
    NumberFieldGroup: {
      variant: "How the buttons sit: `default` puts minus before the input and plus after it; `stacked` is for an input followed by `NumberFieldSteppers`, with the text left-aligned. `default` when left out."
    },
    NumberFieldInput: {
      element: "The `<input>` builder to decorate: `field.control(h.input)` in a `Field`, or `h.input.attr(\"id\", …)` for a `NumberFieldLabel`. `h.input` when left out."
    },
    NumberFieldScrubArea: {
      direction: "Which way a drag changes the value: `horizontal` or `vertical`. `horizontal` when left out."
    }
  }
} satisfies Doc
