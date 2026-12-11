import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Picking one value from a long list, such as a ward or a country, where typing a few letters is quicker than scrolling.",
    "Picking several values from a long list, shown as chips, with `multiple`.",
    "Picking from results fetched as the user types, with `filter: \"none\"`."
  ],
  whenNotToUse: [
    { text: "A short list people should see in full.", instead: "select" },
    { text: "Free text where suggestions only help, and any text is allowed.", instead: "autocomplete" },
    { text: "Searching for a command or a page to go to.", instead: "command-palette" },
    { text: "Typing new tags that aren't in a list.", instead: "tag-input" },
    { text: "Two to five options.", instead: "radio-group" }
  ],
  usage: `
import { Combobox } from "effect/ui/kit"
import {
  ComboboxClear,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxInputGroup,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxList,
  ComboboxPopup,
  ComboboxPositioner,
  ComboboxTrigger
} from "#ui/combobox"

// In the model: \`open: Schema.Boolean\`, \`ward: Schema.NullOr(Schema.String)\`, \`text: Schema.String\`.
// In the messages: \`Opened: {}\`, \`Closed: {}\`, \`Picked: { value: Schema.NullOr(Schema.String) }\`, \`Typed: { text: Schema.String }\`.
const wards = [
  { value: "cardiology", label: "Cardiology" },
  { value: "maternity", label: "Maternity" }
]
Combobox(h, {
  props: { open: model.open, value: model.ward, inputValue: model.text, items: wards },
  onEmit: {
    RequestedOpen: () => Msg.Opened(),
    RequestedClose: () => Msg.Closed(),
    Picked: ({ value }) => Msg.Picked({ value: typeof value === "string" ? value : null }),
    RequestedInputValue: ({ inputValue }) => Msg.Typed({ text: inputValue }),
    Highlighted: () => undefined,
    Settled: () => undefined
  },
  view: (combobox) =>
    h.div.children(
      ComboboxLabel(h, combobox).children("Ward"),
      ComboboxInputGroup(h, combobox).children(
        ComboboxInput(h, combobox).attr("placeholder", "Type to filter"),
        ComboboxClear(h, combobox)?.attr("aria-label", "Clear the ward"),
        ComboboxTrigger(h, combobox).attr("aria-label", "Show all wards")
      ),
      ComboboxPositioner(h, combobox).children(
        ComboboxPopup(h, combobox).children(
          ComboboxEmpty(h, combobox).children("No ward matches."),
          ComboboxList(h, combobox).children(
            ...combobox.items.map(({ value, label }) =>
              ComboboxItem(h, combobox, { value }).children(label, ComboboxItemIndicator(h, combobox, { value }))
            )
          )
        )
      )
    )
})`,
  keyboard: [
    { keys: ["ArrowDown"], action: "Opens the list on the picked option, or the first, then moves the highlight down. Past the last option the highlight leaves the list, and the next press wraps to the first." },
    { keys: ["ArrowUp"], action: "Opens the list on the picked option, or the last, then moves the highlight up, wrapping the same way." },
    { keys: ["Enter"], action: "Picks the highlighted option. With nothing highlighted, closes the list and leaves the key to the form, so it can submit." },
    { keys: ["Space"], action: "Picks the highlighted option while the input is empty. Otherwise it types a space." },
    { keys: ["Escape"], action: "Closes the list. On a closed combobox, clears the text and the value." },
    { keys: ["Backspace"], action: "With `multiple`, in an empty input, removes the last chip. On a focused chip, removes it; so does `Delete`." },
    { keys: ["ArrowLeft"], action: "With `multiple`, with the caret at the start of the input, moves focus to the last chip. On a chip, `ArrowLeft` and `ArrowRight` move between chips and back to the input." }
  ],
  accessibility: [
    "The input has `role=\"combobox\"`, `aria-expanded` and `aria-haspopup=\"listbox\"`, named by `ComboboxLabel`. The list is a `listbox` named by the same label, and each option has `role=\"option\"` and `aria-selected`.",
    "Focus stays in the input. The highlighted option is named by `aria-activedescendant`, so a screen reader reads each option as the arrow keys reach it, and typing goes on working.",
    "The trigger, clear and remove buttons are not Tab stops, and pressing them leaves focus in the input. The trigger is named \"Open popup\" and the clear button \"Clear\" unless you chain an `aria-label`; name them for what they do, such as \"Show all wards\".",
    "`ComboboxEmpty` and `ComboboxStatus` are polite live regions, so \"No ward matches.\" or a count is read without moving focus.",
    "With `multiple`, the chips are a `toolbar`, and a hidden status says which value was removed, as \"Cardiology removed\". Name each `ComboboxChipRemove` with `label`, such as \"Remove Cardiology\".",
    "The picked option has a tick and medium-weight text, and the highlighted one a background, so neither depends on colour alone. The input group shows a ring while the input has focus.",
    "`ComboboxSpinner` is `aria-hidden=\"true\"`. Say \"Searching…\" in `ComboboxStatus` while results load."
  ],
  motion: "The list fades and grows from 95% of its size over 150ms, from the input's side. The input group's border and ring change over 150ms as it gains focus, and the buttons' colours over 150ms on hover. `ComboboxSpinner` turns once a second. With `prefers-reduced-motion: reduce`, Fibre's base styles make every change instant, and the spinner no longer turns smoothly.",
  responsive: "The input group is 240px wide and 34px tall unless `class` says otherwise; give it `w-full` in a narrow form. The list is as wide as the input group, at least 192px, and up to 320px tall, or less when the screen has less room. The trigger and clear buttons are 24px square: on touch screens people tap the input itself, which opens the list.",
  aiNotes: [
    "The kit's `open`, `inputValue` and `items` props are required. Store what `RequestedOpen`, `RequestedClose`, `Picked` and `RequestedInputValue` ask for; the combobox changes nothing on its own.",
    "Draw `combobox.items`, the filtered options, not your own `items`.",
    "`ComboboxClear` is `undefined` while there's nothing to clear, so chain on it with `?.`.",
    "Name the trigger and the clear button with `aria-label`: their default names are generic.",
    "For results fetched as the user types, pass `filter: \"none\"` and the results as `items`.",
    "For `multiple`, put `ComboboxChips` inside the input group, with a `ComboboxChip` and `ComboboxChipRemove` for each value and the input last.",
    "With `inputInPopup`, draw `ComboboxButton` as the control and `ComboboxSearchInput` at the top of the popup, and pass `placeholder` to it: it is the input's only name."
  ],
  related: ["select", "autocomplete", "command-palette", "tag-input"],
  options: {
    ComboboxChip: {
      value: "The selected value this chip shows. It also keys the chip."
    },
    ComboboxChipRemove: {
      value: "The value its chip shows, which the button removes.",
      label: "The button's accessible name, such as \"Remove Cardiology\". \"Remove\" when left out."
    },
    ComboboxSearchInput: {
      placeholder: "The hint in the search input. It is also the input's `aria-label`, so always pass it."
    },
    ComboboxItem: {
      value: "The `value` of this option's entry in the kit's `items`. Required."
    },
    ComboboxItemIndicator: {
      value: "The same `value` as the option it sits in. The tick shows only while that option is picked."
    },
    ComboboxGroup: {
      group: "The `group` of the items inside, as set on their entries in `items`. It also keys the group."
    },
    ComboboxGroupLabel: {
      group: "The same `group` as the `ComboboxGroup` it labels."
    }
  }
} satisfies Doc
