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
import { PenLine } from "lucide"
import {
  RichText,
  RichTextCommand,
  type RichTextCustomToolOptions,
  RichTextEditable,
  RichTextEditor,
  RichTextEditorRoot,
  RichTextLinkForm,
  RichTextToolbar
} from "#ui/rich-text-editor"

// In the model: \`notes: Schema.String\` (HTML) or \`Schema.Any\` (Tiptap's JSON).
// In the messages: \`Edited: { html: Schema.String }\`.
RichTextEditor(h, {
  key: "notes",
  props: { label: "Notes", content: model.notes, placeholder: "Write a note…" },
  onEmit: (event) => (event._tag === "Changed" ? Msg.Edited({ html: event.content.html }) : undefined)
})

// To load another document into the same editor, change \`revision\` with \`content\`:
//   props: { label: "Notes", content: model.loaded, revision: model.loadedAt }

// The same editor from its parts, to add a tool of your own or put more in the frame.
const signOff: RichTextCustomToolOptions = { value: "sign-off", label: "Add sign-off", icon: PenLine, run: (chain) => chain.insertContent("Seen.") }

RichText(h, {
  key: "notes",
  props: { label: "Notes", content: model.notes, handle: "notes" },
  onEmit: (event) => (event._tag === "Changed" ? Msg.Edited({ html: event.content.html }) : undefined),
  view: (editor) =>
    RichTextEditorRoot(h, editor).children(
      RichTextToolbar(h, editor, { tools: ["bold", "italic", "link", signOff] }),
      RichTextLinkForm(h, editor),
      RichTextEditable(h, editor)
    )
})

// From the parent's update, with the editor's \`handle\`:
//   $.run(RichTextCommand.make({ editor: "notes", run: (chain) => chain.focus().insertContent("Seen.") }))`,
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
    "Formatting changed with a shortcut isn't announced: the pressed state of the toolbar's buttons is how a screen reader user checks it.",
    "A tool of your own is a toolbar button like the others: in the arrow-key order, named by its `label` (an icon tool keeps it as `aria-label`), disabled with `data-disabled` and `aria-disabled` while it stays focusable, and a toggle with `aria-pressed` when you give it `pressed`. A press with the mouse keeps the caret in the text."
  ],
  motion: "Nothing moves.",
  responsive:
    "It fills its container's width. The toolbar wraps onto a second line on a narrow screen, and its buttons are 32px squares. The text grows with its content from 128px tall; set `contentClass` for another height. On a phone the toolbar stays above the text, not the keyboard.",
  aiNotes: [
    "For another language pass `props.labels`: any of `RichTextEditorLabels`, with `tools` naming each tool. Words left out stay English; `richTextEditorLabels` holds them.",
    "`label` is required, even with `labelledBy`: the toolbar is named after it.",
    "`content` is read once, when the editor starts. Store what `Changed` sends and don't pass it back on each edit: that fights the caret. To replace the text, change `revision` with `content`.",
    "`Changed` sends `content.html`, `content.json`, `content.text` and `content.empty`. Store the JSON to render it without the editor; the HTML only holds what the editor knows, but sanitise it again if it comes from someone else before putting it in a page.",
    "Check `content.empty`, not `html === \"\"`: an empty editor's HTML is `<p></p>`.",
    "`Left` is sent when focus leaves the text, for saving a draft.",
    "`tools` picks the buttons and their order, such as `[\"bold\", \"italic\", \"link\"]` for a comment box. Shortcuts for the others still work: StarterKit holds all of them.",
    "Tiptap loads the first time an editor starts, with a dynamic import, so it doesn't run on the server and doesn't weigh on pages without one.",
    "Headings are levels 2 and 3: the page's own title is the 1.",
    "Use `RichTextEditor` unless you need something it doesn't draw. It is `RichText` with every part, in order: `RichTextEditorRoot` (the frame), `RichTextToolbar`, `RichTextLinkForm` and `RichTextEditable` (the text). Draw the parts yourself to add a tool of your own, lay the toolbar out by hand, or put something else in the frame, such as a counter under the text.",
    "A tool of your own is a `RichTextCustomToolOptions` in the toolbar's `tools`: `value`, `label`, an optional Lucide `icon`, and `run`, a Tiptap chain such as `(chain) => chain.insertContent(\"…\")`. `pressed` and `disabled` take the running Tiptap editor, such as `(editor) => editor.isActive(\"codeBlock\")`, and are asked again each time the selection moves. Define tools outside `view`.",
    "`RichTextToolbar`'s `view` lays the toolbar out by hand with `RichTextToolGroup`, `RichTextToolButton`, `RichTextCustomTool` and `RichTextToolSeparator`. Draw exactly the tools its `tools` lists, in that order: the toolbar moves focus by that list. Built-in tools sit in the groups `text`, `blocks`, `link` and `history`; custom ones in `custom`, or their own `group`.",
    "Always draw `RichTextLinkForm` when the toolbar has the Link tool: the tool and Control+K open it.",
    "`extensions` adds Tiptap extensions after StarterKit, read when the editor starts: `[CharacterCount.configure({ limit: 280 })]` from `@tiptap/extensions`, which Fibre already depends on. For one in another package, such as a task list (`TaskList` and `TaskItem` from `@tiptap/extension-list`), add that package to your app first. StarterKit already holds every built-in tool, links and undo: don't add those again.",
    "`editor.tiptap` in the parts is the running Tiptap editor, to read in `view`, such as `editor.tiptap?.storage.characterCount.characters()`. It is `undefined` until the editor starts and on the server.",
    "To change the text from outside the editor, give it a `handle`, unique on the page, and run `RichTextCommand.make({ editor: handle, run })` from the parent's `update`. Add `.focus()` to the chain to put the caret back in the text."
  ],
  related: ["textarea", "markdown", "toolbar", "field"]
} satisfies Doc
