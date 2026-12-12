import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Choosing several people and groups at once, such as who to assign a course to.",
    "Picking from a list too long to show, where the app searches as the person types.",
    "A field that should also take a pasted list of emails, which the app looks up."
  ],
  whenNotToUse: [
    { text: "Choosing one option from a list that filters as you type.", instead: "combobox" },
    { text: "Free text tags that aren't looked up anywhere.", instead: "tag-input" },
    { text: "A short list of options that all fit on screen.", instead: "checkbox-group" },
    { text: "Choosing one option from a short fixed list.", instead: "select" }
  ],
  usage: `
import { MultiSelect, type MultiSelectOption } from "#ui/multi-select"

// In the model: \`selected\`, \`query\`, \`results\` and \`loading\`.
// On \`Queried\`, store the query, set \`loading\` and start a search; when it
// returns, store \`results\` and clear \`loading\`.
MultiSelect(h, {
  id: "assignees",
  label: "People and groups",
  selected: model.selected,
  query: model.query,
  results: model.results,
  loading: model.loading,
  onQuery: (query) => Msg.Queried({ query }),
  onChange: (selected) => Msg.Changed({ selected }),
  onPaste: (text) => Msg.PastedEmails({ text })
})`,
  keyboard: [
    { keys: ["ArrowDown", "ArrowUp"], action: "Open the results, then move the highlight through them." },
    { keys: ["Enter"], action: "Adds the highlighted result, or removes it if it is already chosen." },
    { keys: ["Escape"], action: "Closes the results; pressed again, clears the text. The chips stay." },
    { keys: ["Backspace"], action: "In the empty field, focuses the last chip, opening the fold if it is hidden. On a chip, removes it." },
    { keys: ["Delete"], action: "On a chip, removes it." },
    { keys: ["ArrowLeft"], action: "With the caret at the start of the field, focuses the last chip, or the \"+N more\" button. On a chip, focuses the one before." },
    { keys: ["ArrowRight"], action: "On a chip, focuses the next one, then the \"+N more\" button or the field." },
    { keys: ["Enter", "Space"], action: "On a chip, removes it. On \"+N more\", shows every chip and focuses the first it showed." }
  ],
  accessibility: [
    "The field is a combobox named by `label`, which is shown above it. Focus stays in the field while the highlight moves through the results.",
    "The chips are a list named \"Selected\", so a screen reader says how many are chosen. Each remove button names its option, such as \"Remove Ana Souza\".",
    "The remove buttons stay out of the Tab order, as the arrow keys reach them. The chip with focus shows the ring.",
    "A polite live region says each add and remove once, such as \"Ana Souza added\".",
    "Results are grouped under their `group`, each group named by its heading. A chosen result is marked selected and shows a tick, so it never rests on colour.",
    "While `loading`, a spinner shows and \"Searching…\" is said. A search that found nothing says \"No results\".",
    "With `max` reached, the other results are marked unavailable and can't be picked."
  ],
  motion: "The results fade and grow from the field, and the spinner turns while loading. With `prefers-reduced-motion: reduce` both stand still.",
  responsive: "The field fills its container, up to 28rem. Chips wrap onto new lines and a long name is cut short with an ellipsis. Each remove button takes presses over 24px, for touch.",
  aiNotes: [
    "It keeps no data: store `selected` and `query` from `onChange` and `onQuery`, search in a command, and pass `results` and `loading`.",
    "Pass `results` already filtered for `query`. The multi-select doesn't filter them again.",
    "`onChange` sends the whole new choice, not one item: replace `selected` with it.",
    "Give each option a stable `value`, such as an id, and a `group` such as \"People\" or \"Groups\" to list them under headings.",
    "`onPaste` gets text with commas or new lines, such as a list of emails. Resolve it in the app and send a new `selected`. Without `onPaste`, pasting types into the field.",
    "`id` must be unique on the page. Pass `labels` for another language: `remove`, `added`, `removed` and `more` are functions."
  ],
  related: ["combobox", "tag-input", "badge", "avatar", "checkbox-group"]
} satisfies Doc
