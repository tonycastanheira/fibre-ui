import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A text field where any text is allowed, but suggestions save typing, such as a search box or a medicine name.",
    "Search with recent or popular queries shown under the box.",
    "A command palette, with `inline` and `AutocompletePanel`, where the list sits under the input with no popup."
  ],
  whenNotToUse: [
    { text: "The value must be one of the listed options.", instead: "combobox" },
    { text: "A short, fixed list people don't need to search.", instead: "select" },
    { text: "Several values, each kept as a tag.", instead: "tag-input" },
    { text: "Searching with no suggestions at all.", instead: "search-input" },
    { text: "Commands opened with a shortcut over the whole app.", instead: "command-palette" }
  ],
  usage: `
import { Autocomplete } from "effect/ui/kit"
import {
  AutocompleteClear, AutocompleteEmpty, AutocompleteInput, AutocompleteInputGroup, AutocompleteItem,
  AutocompleteLabel, AutocompleteList, AutocompletePopup, AutocompletePositioner
} from "#ui/autocomplete"

// In the model: \`open: Schema.Boolean\` and \`query: Schema.String\`.
// In the messages: \`OpenedSuggestions: {}\`, \`ClosedSuggestions: {}\` and \`Typed: { text: Schema.String }\`.
const medicines = [
  { value: "amoxicillin", label: "Amoxicillin" },
  { value: "ibuprofen", label: "Ibuprofen" }
]

Autocomplete(h, {
  key: "medicine",
  props: { open: model.open, value: model.query, items: medicines },
  onEmit: {
    RequestedOpen: () => Msg.OpenedSuggestions(),
    RequestedClose: () => Msg.ClosedSuggestions(),
    Updated: ({ value }) => Msg.Typed({ text: value }),
    Highlighted: () => undefined,
    Settled: () => undefined
  },
  view: (autocomplete) =>
    h.div.children(
      AutocompleteLabel(h, autocomplete).children("Medicine"),
      AutocompleteInputGroup(h, autocomplete).children(
        AutocompleteInput(h, autocomplete).attr("placeholder", "Start typing a name"),
        AutocompleteClear(h, autocomplete)?.attr("aria-label", "Clear the search")
      ),
      AutocompletePositioner(h, autocomplete).children(
        AutocompletePopup(h, autocomplete).children(
          AutocompleteEmpty(h, autocomplete).children("No medicine matches."),
          AutocompleteList(h, autocomplete).children(
            autocomplete.items.map(({ value, label }) => AutocompleteItem(h, autocomplete, { value }).children(label))
          )
        )
      )
    )
})`,
  keyboard: [
    { keys: ["ArrowDown"], action: "Opens the suggestions, then moves the highlight down. Past the last item the highlight leaves the list, and the next press wraps to the first." },
    { keys: ["ArrowUp"], action: "Opens the suggestions, then moves the highlight up, leaving the list past the first item." },
    { keys: ["Enter"], action: "Puts the highlighted item's label in the input and closes the suggestions. With nothing highlighted, closes them and leaves `Enter` to submit the form." },
    { keys: ["Space"], action: "Picks the highlighted item while the input is empty. Otherwise it types a space." },
    { keys: ["Escape"], action: "Closes the suggestions. Pressed again on a closed autocomplete, clears the text." },
    { keys: ["Tab"], action: "Moves focus on from the input. The clear and chevron buttons are not Tab stops." }
  ],
  accessibility: [
    "The input is a `combobox` with `aria-expanded` and `aria-autocomplete`, and the list is a `listbox` of `option` items. Focus stays in the input and the highlighted item is its `aria-activedescendant`, so a screen reader reads each suggestion as the highlight moves.",
    "`AutocompleteLabel` names the input and the list. Without one, chain an `aria-label` on `AutocompleteInput`; a placeholder is not a name.",
    "`AutocompleteEmpty` and `AutocompleteStatus` are polite live regions, so \"No medicine matches\" or a result count is read out when it changes.",
    "The clear and chevron buttons are not Tab stops, since `Escape` clears and the arrow keys open the list. They still need names: the kit gives the clear button \"Clear\" and the chevron \"Open popup\" when they have none; pass clearer ones.",
    "Focus stays in the input, so the highlighted suggestion shows a 2px ring as strong as the focus ring, as well as the accent background, not colour alone. Disabled suggestions can be highlighted but not picked, and are dimmed.",
    "The input group shows the focus ring when the input has focus; the `command` row draws it just inside its edge, so a panel can't clip it."
  ],
  motion: "The suggestions fade in and grow from 97% over the theme's fast duration (150ms by default), from the input, and the reverse as they close. The suggestions' and buttons' colours change over the same duration on hover. With `prefers-reduced-motion: reduce`, every change is instant.",
  responsive: "The input group is 16rem wide by default; pass a `class` such as `w-full` on a narrow screen. The suggestions are as wide as the group, at least 12rem, and at most 20rem tall or the space left on screen, and they flip above the input when there's no room below. Suggestions are 30px tall. On a phone, the software keyboard takes much of the screen, so keep the list short.",
  aiNotes: [
    "Pass `labels` to `AutocompleteClear` and `AutocompleteTrigger` to translate their names (\"Clear\", \"Open popup\"), starting from `autocompleteLabels`, and the kit's `dismissLabel` prop for the hidden dismiss button.",
    "`props.open`, `props.value` and `props.items` are required. `open` and `value` are controlled: set `open` from `RequestedOpen` and `RequestedClose`, and `value` from `Updated`. `onEmit` also needs `Highlighted` and `Settled`.",
    "The text is the value. Picking an item puts its label in the input; nothing is selected. Use `combobox` when the value must be one of the items.",
    "Draw `autocomplete.items`, the filtered list, not your own `items`.",
    "`AutocompleteClear` returns `undefined` while the input is empty: chain with `?.`.",
    "For suggestions fetched while typing, pass `filter: \"none\"` and give `items` the results.",
    "Use `AutocompleteGroup` and `AutocompleteGroupLabel` with the same `group`, and set `group` on each item. Draw groups from `autocomplete.groups`.",
    "For a command palette, pass `inline: true`, put the parts in `AutocompletePanel`, and use `variant: \"command\"` on the input group. There is no positioner or popup then."
  ],
  related: ["combobox", "search-input", "command-palette", "select", "tag-input"]
} satisfies Doc
