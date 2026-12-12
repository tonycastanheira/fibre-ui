import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Choosing a colour from a short set of named swatches, such as an accent colour or a label's colour.",
    "Offering a few suggested colours while still allowing any colour."
  ],
  whenNotToUse: [
    { text: "Choosing between options that aren't colours.", instead: "radio-group" },
    { text: "Switching between views with short text labels.", instead: "segmented-control" },
    { text: "Entering an exact colour value as text, such as in a theme editor.", instead: "input" }
  ],
  usage: `
import { ColorPicker } from "#ui/color-picker"

// In the model: \`colour: Schema.String\`, such as "#7c3aed".
// In the messages: \`ColourPicked: { value: Schema.String }\`.
ColorPicker(h, {
  label: "Accent colour",
  value: model.colour,
  swatches: [
    { value: "#7c3aed", name: "Violet" },
    { value: "#2563eb", name: "Blue" },
    { value: "#0d9488", name: "Teal" }
  ],
  onPick: (value) => Msg.ColourPicked({ value })
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the picked swatch, or to the first swatch if a custom colour is picked, then to the custom colour input. The other swatches are not Tab stops." },
    { keys: ["ArrowRight"], action: "Picks the next swatch, wrapping to the first. `ArrowDown` does the same." },
    { keys: ["ArrowLeft"], action: "Picks the previous swatch, wrapping to the last. `ArrowUp` does the same." },
    { keys: ["Space"], action: "Picks the focused swatch. On the custom colour input, opens the browser's colour picker." }
  ],
  accessibility: [
    "The swatches are a `radiogroup` of `radio` buttons, named by `label`. Each swatch is named in words, such as \"Violet\", so a screen reader says \"Accent colour, radio group, Violet, radio button, checked, 1 of 3\". The name is also a tooltip.",
    "The picked swatch has a ring around it, so it is marked by a shape, not only its colour. The picked colour's name and hex value are also written out under the swatches, such as \"Violet · #7c3aed\".",
    "The custom colour is the browser's own `<input type=\"color\">`, labelled by the words beside it and the current value.",
    "In a right-to-left layout, `ArrowLeft` and `ArrowRight` swap, so they still follow the reading direction. `Enter` on a swatch does nothing.",
    "`label` is required and not shown. If there's a visible heading for the choice, use the same words.",
    "Pick swatch colours that are distinct from each other and from the page, and names that say the colour, not its use."
  ],
  motion: "The ring around the picked swatch changes over 150ms. With `prefers-reduced-motion: reduce`, the change is instant.",
  responsive: "Swatches are 28px circles, 8px apart, and wrap onto new lines on a narrow screen.",
  aiNotes: [
    "Translate its one fixed piece of text, \"Custom colour\", with `customLabel`. The swatches' names are yours.",
    "`label`, `value`, `swatches` and `onPick` are all required. Keep `value` in the model and update it from `onPick`.",
    "Use hex values such as `#7c3aed`. Three-digit hex such as `#fff` is written out as `#ffffff`, the only form the native colour input takes; any other value, such as `red`, leaves the custom input at black. A value that matches no swatch leaves them all unpicked.",
    "`onPick` always gets lowercase six-digit hex, and the swatches are compared that way, so `#FFF` and `#ffffff` are the same swatch.",
    "A colour listed twice is offered once, under its first name.",
    "The custom input sends `onPick` when the browser's picker commits a colour, not on every move inside it.",
    "Pass a `key` when a view has more than one colour picker."
  ],
  related: ["radio-group", "segmented-control", "choice-cards", "input"]
} satisfies Doc
