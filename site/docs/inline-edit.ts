import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Renaming something in place, such as a page title or a list's name, where a form would be heavy.",
    "One short value that people change now and then, and save as soon as they're done."
  ],
  whenNotToUse: [
    { text: "Several values that are saved together, or a value that needs checking with an error to show.", instead: "form" },
    { text: "Text longer than a line.", instead: "textarea" },
    { text: "A field that's always a field.", instead: "input" }
  ],
  usage: `
import { InlineEdit, inlineEditRefs } from "#ui/inline-edit"

// In the model: \`title: Schema.String\`, \`editing: Schema.Boolean\`, \`draft: Schema.String\`.
// In the messages: \`Edit: {}\`, \`Drafted: { value: Schema.String }\`, \`Save: {}\`, \`Leave: {}\`, \`Cancel: {}\`.
// In update, move focus as editing starts and ends:
//   Edit: copy \`title\` into \`draft\`, set \`editing\`, then
//     HtmlCommand.Focus and HtmlCommand.Select on inlineEditRefs("title").field
//   Save: ignore it unless \`editing\`; copy \`draft\` into \`title\`, clear \`editing\`, then
//     HtmlCommand.Focus on inlineEditRefs("title").trigger
//   Leave: as Save, but don't move focus: Tab or a click already sent it somewhere
//   Cancel: clear \`editing\`, then HtmlCommand.Focus on inlineEditRefs("title").trigger
InlineEdit(h, {
  key: "title",
  label: "Title",
  value: model.title,
  editing: model.editing,
  draft: model.draft,
  onEdit: Msg.Edit(),
  onDraft: (value) => Msg.Drafted({ value }),
  onSave: Msg.Save(),
  onLeave: Msg.Leave(),
  onCancel: Msg.Cancel()
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the text, which is a button." },
    { keys: ["Enter"], action: "On the text, starts editing. In the field, saves. `Space` also starts editing; in the field it types a space." },
    { keys: ["Escape"], action: "In the field, cancels and keeps the saved value." },
    { keys: ["Tab", "Shift+Tab"], action: "In the field, saves and moves on to the next or previous control, when the app handles `onLeave` without moving focus." }
  ],
  accessibility: [
    "At rest it's a native `button` named \"Edit\", the label and the value, so a screen reader says \"Edit Title: Quarterly plan, button\". `editLabel` changes \"Edit\" for other languages. The name ends with the words shown, so a voice control user can say them.",
    "While editing it's a text field named by `label`, with a 2px ring in the focus ring colour that's always shown.",
    "It doesn't move focus itself. On `onEdit` the app must focus the field, and on `onSave` and `onCancel` focus the button, using `inlineEditRefs(key)`. Otherwise focus falls to the page when the field goes away. On `onLeave`, sent when the field loses focus, leave focus alone: it has already moved where the person sent it.",
    "Enter and Escape are ignored while an input method is composing, so people typing with one can finish a word.",
    "At rest it looks like plain text, with a background on hover and the text cursor. Nothing else shows it can be edited, so put it where people expect to edit, or say so nearby.",
    "With an empty value it shows `placeholder` in a muted colour, and its name ends with it: \"Edit Description: Add a description\".",
    "It has no error state. If a value can be wrong, check it on save and say why in text next to it, or use a form."
  ],
  motion: "Nothing moves. The hover background appears at once.",
  responsive: "It fills the width of its container and is at least 32px tall, at rest and while editing. On a touch screen a tap opens the field and the keyboard; tapping elsewhere saves.",
  aiNotes: [
    "All of `key`, `label`, `value`, `editing`, `draft`, `onEdit`, `onDraft`, `onSave` and `onCancel` are required; `onLeave` is optional but recommended. It holds no state.",
    "Ignore `onSave` and `onLeave` when not editing: the field can send its blur as it goes away after Escape.",
    "Pass `onLeave` and save on it without moving focus. Without it, leaving the field sends `onSave`, and focusing the button there pulls focus back from where Tab took it.",
    "Copy `value` into `draft` on `onEdit`, or the field shows an old draft.",
    "Decide what an empty draft means on save, such as keeping the old value.",
    "Use `class` for text styles shared by both states, such as `text-lg font-semibold` to match a heading. If it is the page's title, wrap it in a heading element: the button isn't one.",
    "Pass `labels` to translate `empty`, shown for an empty value, and `edit`, the button's name, a function of `{ label, value }`. `inlineEditLabels` is the English default; `placeholder` and `editLabel`, when given, still win."
  ],
  related: ["input", "field", "textarea", "form"]
} satisfies Doc
