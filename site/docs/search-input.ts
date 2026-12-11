import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Searching or filtering a list or a page as people type.",
    "A search field in a header, with a hint of its keyboard shortcut."
  ],
  whenNotToUse: [
    { text: "Choosing one value from a list of suggestions.", instead: "combobox" },
    { text: "Running commands or jumping anywhere in the app from one box.", instead: "command-palette" },
    { text: "A text field that isn't a search.", instead: "input" }
  ],
  usage: `
import { SearchInput, searchInputRef } from "#ui/search-input"

// In the model: \`query: Schema.String\`.
// In the messages: \`Searched: { value: Schema.String }\`, \`SearchCleared: {}\`.
SearchInput(h, {
  key: "search",
  label: "Search the components",
  placeholder: "Search…",
  value: model.query,
  shortcut: ["⌘", "K"],
  onUpdate: (value) => Msg.Searched({ value }),
  onClear: () => Msg.SearchCleared()
})

// In the update, on \`SearchCleared\`: empty the query and give the field focus back.
// $.evolve({ query: "" }).run(HtmlCommand.Focus.make({ ref: searchInputRef("search") }).pipe(Command.asNoop))`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to the field, then to the clear button while there is a query." },
    { keys: ["Escape"], action: "In most browsers, clears the field: it is the browser's own behaviour for a search field." },
    { keys: ["Enter"], action: "On the clear button, clears the query. `Space` does the same." }
  ],
  accessibility: [
    "It is a `search` landmark, so a screen reader can list it and jump to it. The field is `type=\"search\"` and named by `label`; the placeholder is not its name.",
    "The magnifier is `aria-hidden`.",
    "The clear button is named \"Clear the search\" (or `clearLabel`) and shows only while there is a query. Pressing it removes the button, so focus falls to the page unless the app gives it back to the field with `searchInputRef(key)` on `onClear`.",
    "The shortcut hint shows only while the field is empty, and is read as text. It is only a hint: binding the shortcut is the app's job.",
    "Results aren't announced. Say how many there are in a polite live region, such as \"12 results\", after people stop typing.",
    "The focus ring is on the whole group, around the icon and the buttons, not only the field."
  ],
  motion: "The group's border and focus ring change over 150ms, and the clear button's colour does too. Fibre UI's stylesheet cuts every transition to almost nothing with `prefers-reduced-motion: reduce`.",
  responsive: "It fills its container's width and is 34px tall. The clear button is 24px square. On a phone, a search field shows a keyboard with a search key; hide the shortcut hint on touch screens, where it means nothing.",
  aiNotes: [
    "For another language pass `labels: { clear }`. `searchInputLabels` holds the English; `clearLabel` still works and wins over it.",
    "`key`, `label`, `value`, `onUpdate` and `onClear` are required. `key` must be unique on the page.",
    "On `onClear`, empty the query and focus the field again with `searchInputRef(key)`.",
    "`shortcut` only draws keys. Listen for the shortcut yourself and focus the field with `searchInputRef(key)`.",
    "The browser's own clear button is hidden, so there's only one. Don't add another.",
    "`autocomplete` is off. Pass `name` only if the query is submitted with a form."
  ],
  related: ["input", "command-palette", "combobox", "autocomplete", "kbd"]
} satisfies Doc
