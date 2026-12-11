import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Collecting a short list of free-text values in one field, such as tags, keywords or email domains.",
    "Showing what has been added as removable chips, next to where more are typed."
  ],
  whenNotToUse: [
    { text: "Picking from a fixed list of options.", instead: "combobox" },
    { text: "A few known options to turn on or off.", instead: "checkbox-group" },
    { text: "One free-text value.", instead: "input" }
  ],
  usage: `
import { TagInput, tagInputRef } from "#ui/tag-input"

// In the model: \`tags: Schema.Array(Schema.String)\`, \`draft: Schema.String\`.
// In the messages: \`Drafted: { value: Schema.String }\`, \`Added: { tag: Schema.String }\`,
// \`Removed: { tag: Schema.String }\`.
// In update, Added appends the tag and clears \`draft\`. Removed filters it out
// and gives focus back to the field, since the removed button had it:
//   Removed: ($, { tag }) =>
//     $.set({ ...$.model, tags: $.model.tags.filter((each) => each !== tag) })
//       .run(HtmlCommand.Focus.make({ ref: tagInputRef("tags") }).pipe(Command.asNoop))
TagInput(h, {
  key: "tags",
  label: "Tags",
  tags: model.tags,
  draft: model.draft,
  onDraft: (value) => Msg.Drafted({ value }),
  onAdd: (tag) => Msg.Added({ tag }),
  onRemove: (tag) => Msg.Removed({ tag })
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves through each tag's remove button, then the field." },
    { keys: ["Enter"], action: "In the field, adds what's typed as a tag, unless it's blank, already added or the limit is reached. On a remove button, removes that tag." },
    { keys: [","], action: "Typed or pasted at the end of the field, adds what's before it as a tag." },
    { keys: ["Backspace"], action: "In an empty field, removes the last tag." },
    { keys: ["Space"], action: "On a remove button, removes that tag." }
  ],
  accessibility: [
    "The field is named by `label`, and so is the list of tags, so a screen reader says \"Tags, list, 2 items\" and can count them.",
    "Each tag's remove button is named \"Remove <tag>\", so it says which tag it removes. Translate it with `removeLabel`.",
    "Keys pressed while an input method is composing text, such as for Japanese, are left alone.",
    "When a tag is removed with its button, the button goes away. Give the component a `key` and focus `tagInputRef(key)` in your `onRemove` update, so focus lands back in the field instead of being lost to the page. Removing with Backspace keeps focus in the field anyway.",
    "At `max`, the field turns read-only rather than disabled, so it keeps focus, and its hint changes to \"Remove a tag to add another\" (set it with `fullPlaceholder`). Show the limit in nearby text too, such as \"Up to 5 tags\".",
    "A blank or repeated tag is not added and nothing is said. If that could confuse people, show a hint.",
    "The field shows its focus with a 2px outline in the ring colour round the whole box, which keeps 3:1 against the background. `label` is not shown: put a visible label above it with the same words."
  ],
  motion: "Nothing moves.",
  responsive: "Tags wrap onto more lines and the field takes the rest of the last line, at least 96px wide. On a phone's keyboard the Enter key says \"Done\". Each remove button looks 20px square but takes taps across 28px, over the 24px WCAG 2.5.8 asks for.",
  aiNotes: [
    "`label`, `tags`, `draft`, `onDraft`, `onAdd` and `onRemove` are all required. It holds no state.",
    "Always pass a `key` and focus `tagInputRef(key)` in the `onRemove` update; without it, removing a tag by its button loses keyboard focus.",
    "In `onAdd`, append the tag and clear `draft`. The tag arrives trimmed, and blank or repeated tags never arrive.",
    "Enter isn't cancelled when there's nothing to add, so inside a `<form>` it submits the form. Handle that if the field is in a form.",
    "Don't use it to pick from known options: use `combobox`.",
    "It takes its text through `placeholder`, `fullPlaceholder` and `removeLabel` rather than `labels`: pass all three to translate it, or the English defaults show."
  ],
  related: ["combobox", "input", "checkbox-group", "badge"]
} satisfies Doc
