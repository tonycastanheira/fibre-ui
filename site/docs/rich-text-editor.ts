import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Text that needs structure or emphasis: notes, descriptions, messages, articles or lesson content with headings, lists, quotes and links.",
    "Content you store as HTML or JSON and show again elsewhere, formatted the same."
  ],
  whenNotToUse: [
    { text: "Plain text, however long, such as a comment or a bio without formatting.", instead: "textarea" },
    { text: "One line, such as a title or a name.", instead: "input" },
    { text: "Showing formatted text that nobody edits.", instead: "markdown" },
    { text: "A short value changed in place on the page.", instead: "inline-edit" }
  ],
  usage: `
import { RichTextEditor } from "#ui/rich-text-editor"

// In the model: \`notes: Schema.String\` (HTML) or \`Schema.Any\` (Tiptap's JSON).
// In the messages: \`Edited: { html: Schema.String }\`.
RichTextEditor(h, {
  key: "notes",
  props: { label: "Notes", content: model.notes, placeholder: "Write a note…" },
  onEmit: (event) => (event._tag === "Changed" ? Msg.Edited({ html: event.content.html }) : undefined)
})

// To load another document into the same editor, change \`revision\` with \`content\`:
//   props: { label: "Notes", content: model.loaded, revision: model.loadedAt }`,
  keyboard: [
    { keys: ["Tab"], action: "Moves into the text. The toolbar is one Tab stop before it." },
    { keys: ["Control+B", "Control+I", "Control+U"], action: "Bold, italic, underline. `Command` instead of `Control` on a Mac, here and below." },
    { keys: ["Control+Shift+S", "Control+E"], action: "Strikethrough, code." },
    { keys: ["Control+Alt+2", "Control+Alt+3"], action: "Heading 2, heading 3. `Control+Alt+0` back to a paragraph." },
    { keys: ["Control+Shift+8", "Control+Shift+7"], action: "Bulleted list, numbered list." },
    { keys: ["Control+Shift+B", "Control+Alt+C"], action: "Quote, code block." },
    { keys: ["Control+K"], action: "Opens the link field for the selection, with the current link's address if there is one." },
    { keys: ["Control+Z", "Control+Shift+Z"], action: "Undo, redo." },
    { keys: ["Tab", "Shift+Tab"], action: "In a list item, indents or outdents it. Elsewhere, moves focus on." },
    { keys: ["Escape", "Alt+F10"], action: "Leaves the text for the toolbar, so Tab and Shift+Tab can move on from anywhere, lists included." },
    { keys: ["ArrowLeft", "ArrowRight", "Home", "End"], action: "In the toolbar, move between its buttons, mirrored right to left. Disabled buttons stay reachable." },
    { keys: ["Enter", "Space"], action: "On a toolbar button, applies it and puts focus back in the text where it was." },
    { keys: ["Enter", "Escape"], action: "In the link field, saves the link or cancels; both put focus back in the text." }
  ],
  accessibility: [
    "The text is a `role=\"textbox\"` with `aria-multiline`, named by `label`, or by a visible label through `labelledBy`. `describedBy` and `invalid` link a hint and an error, as a `Field` does.",
    "The toolbar is a `toolbar` named after the editor (\"Formatting, Notes\"), one Tab stop, with `aria-controls` pointing at the text. Each button is named and carries `aria-keyshortcuts`; the formatting buttons carry `aria-pressed` for the selection, so a screen reader says \"Bold, toggle button, pressed\".",
    "Undo and Redo are disabled while there's nothing to undo or redo, and stay focusable so the toolbar's order doesn't shift.",
    "Escape and Alt+F10 leave the text for the toolbar. Without that, Tab inside a list indents and there would be no way out by keyboard.",
    "The placeholder is also `aria-placeholder`, so it's said when the text is empty. A placeholder isn't a label: always pass `label` or `labelledBy`.",
    "Read-only text, with `editable: false`, says `aria-readonly`, stays focusable to read and copy, and its toolbar is disabled.",
    "The focus ring goes round the whole editor, toolbar included, when the text has keyboard focus.",
    "Links only keep web, mail, phone and same-site addresses. A `javascript:` address is refused.",
    "Formatting changed with a shortcut isn't announced: the pressed state of the toolbar's buttons is how a screen reader user checks it."
  ],
  motion: "Nothing moves.",
  responsive:
    "It fills its container's width. The toolbar wraps onto a second line on a narrow screen, and its buttons are 32px squares. The text grows with its content from 128px tall; set `contentClass` for another height. On a phone the toolbar stays above the text, not the keyboard.",
  aiNotes: [
    "`label` is required, even with `labelledBy`: the toolbar is named after it.",
    "`content` is read once, when the editor starts. Store what `Changed` sends and don't pass it back on each edit: that fights the caret. To replace the text, change `revision` with `content`.",
    "`Changed` sends `content.html`, `content.json`, `content.text` and `content.empty`. Store the JSON to render it without the editor; the HTML only holds what the editor knows, but sanitise it again if it comes from someone else before putting it in a page.",
    "Check `content.empty`, not `html === \"\"`: an empty editor's HTML is `<p></p>`.",
    "`Left` is sent when focus leaves the text, for saving a draft.",
    "`tools` picks the buttons and their order, such as `[\"bold\", \"italic\", \"link\"]` for a comment box. Shortcuts for the others still work: StarterKit holds all of them.",
    "Tiptap loads the first time an editor starts, with a dynamic import, so it doesn't run on the server and doesn't weigh on pages without one.",
    "Headings are levels 2 and 3: the page's own title is the 1."
  ],
  related: ["textarea", "markdown", "toolbar", "field"]
} satisfies Doc
