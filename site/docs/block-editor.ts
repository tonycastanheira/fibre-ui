import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A course editor, where one lesson is a list of blocks: text, pictures, quiz questions, flashcards, video.",
    "Content an admin builds from parts the app defines, adding, moving and deleting whole blocks.",
    "Content where an AI can rewrite one block at a time, such as shorten or simplify, while the rest stays editable."
  ],
  whenNotToUse: [
    { text: "One piece of formatted text, with headings and lists inside it.", instead: "rich-text-editor" },
    { text: "Rows a person only puts in order, with no content to edit.", instead: "sortable-list" },
    { text: "Showing a finished lesson to a learner.", instead: "markdown" },
    { text: "A deck of flashcards on its own.", instead: "flashcard" }
  ],
  usage: `
import { Image, Sparkles, Type } from "lucide"
import { BlockEditor, BlockEditorAddMenu, type BlockOperation } from "#ui/block-editor"
import { RichTextEditor } from "#ui/rich-text-editor"

// In the model: the lesson's blocks, and what Undo would bring back.
// In the update:
Operated: ($, { operation }) => save($.model, operation),       // one insert, delete or move
Asked: ($, { id }) => $.set($.model).run(BlockEditorAddMenu.make({ editor: "lesson", after: id })),

// In the view:
BlockEditor(h, {
  key: "lesson",
  label: model.title,
  blocks: model.blocks.map((block) => ({ id: block.id, type: block.type, label: labelOf(block), generating: block.generating })),
  types: {
    text: {
      name: "Text",
      icon: Type,
      view: (id) =>
        RichTextEditor(h, {
          key: id,
          props: { label: "Text", content: textOf(id), slashMenu: true },
          onEmit: (event) =>
            event._tag === "Changed" ? Msg.Wrote({ id, html: event.content.html })
            : event._tag === "Slash" ? Msg.Asked({ id })
            : undefined
        })
    },
    image: { name: "Image", icon: Image, view: (id) => imageBlock(h, id) }
  },
  onOperation: (operation: BlockOperation) => Msg.Operated({ operation }),
  actions: [{ id: "regenerate", label: "Regenerate", icon: Sparkles }],
  onAction: (id, action) => Msg.Rewrite({ id, action }),
  onUndo: () => Msg.Undid()
})`,
  keyboard: [
    { keys: ["Tab", "Shift+Tab"], action: "Moves through each block's handle, its content and its toolbar, then the + button before the next block." },
    { keys: ["ArrowLeft", "ArrowRight"], action: "Moves between the buttons of a block's toolbar, which is one Tab stop." },
    { keys: ["Space", "Enter"], action: "On a handle, picks the block up; again, drops it." },
    { keys: ["ArrowUp", "ArrowDown"], action: "With a block picked up, moves where it will land." },
    { keys: ["Escape"], action: "With a block picked up, puts it back. In a menu, closes it." },
    { keys: ["Alt+ArrowUp", "Alt+ArrowDown"], action: "With focus anywhere in a block, its toolbar, \"More\" and its editable text included, or on the + button after it, moves the block up or down one place. In an open menu, the arrow keys stay the menu's." },
    { keys: ["/"], action: "At the start of an empty paragraph in a text block with `slashMenu`, opens the add menu after that block." },
    { keys: ["F6"], action: "Moves into the \"Block deleted\" toast, to reach Undo, and back." }
  ],
  accessibility: [
    "The editor is a list named by `label`. Each block is a list item named by its own `label`, so a screen reader says which block it is in.",
    "Each block's handle is a button named \"Move\" and the block's label. Picking it up, each move, the drop and a cancel are announced with `sortable-list`'s words, which `labels.reorder` replaces.",
    "A move with Alt and an arrow key keeps focus where it was, and says the block's new place, such as \"Text: Welcome moved to 2 of 4.\"",
    "Each block's toolbar is a `toolbar` named after the block. Icon-only actions are named by their `label`. \"More\" is a menu button that says when it is open; Move up is disabled on the first block and Move down on the last.",
    "A block being rewritten has `aria-busy=\"true\"`, its content is `inert` and its toolbar is disabled. When it starts, a polite live region says so, such as \"Rewriting Text: Welcome…\". Say the result from the block's own content.",
    "After a delete, focus moves to the block that took its place, or the one before, and \"Block deleted\" shows in a toast for eight seconds with Undo. F6 reaches it from the keyboard.",
    "The + buttons are named after the block they follow, such as \"Add a block after Text: Welcome\". They show on hover and focus, and always on touch screens.",
    "Each block type's content draws its own fields: name them as the app's other fields are named."
  ],
  motion: "Toolbars and + buttons fade in on hover and focus, and a block being rewritten has a light passing over its words. With `prefers-reduced-motion: reduce` they appear at once and the words stand still.",
  responsive: "Blocks fill their container's width. The handle and toolbar keep their size and the content shrinks between them, wrapping as the block type allows. On a touch screen, with no hover, toolbars and + buttons always show; every control is at least 24px.",
  aiNotes: [
    "The editor doesn't know block types: register each in `types`, by the key a block's `type` names, with its translated `name`, a Lucide `icon` and a `view` that draws its content by id.",
    "Apply each `BlockOperation` and save that one block. Never send the whole list: the editor emits exactly one operation per action. A move means splice out at `from` and back in at `to`.",
    "Content changes are not operations: a block's `view` sends its own messages, such as `RichTextEditor`'s `Changed`.",
    "For \"/\", give text blocks' `RichTextEditor` `slashMenu: true` and, on `Slash`, run `BlockEditorAddMenu.make({ editor, after })` with the editor's `key` and the block's id.",
    "Set `generating: true` while the AI works on a block, and clear it when the result arrives. Change the rich text editor's `revision` to show the new text.",
    "Keep the last deleted block and its index for `onUndo`. Without `onUndo` the toast has no Undo.",
    "Give each block a short `label` that says its type and first words, such as \"Text: Welcome to…\". It names the block, its handle and its toolbar.",
    "Use `readOnly` to show a lesson that can't be changed: no handles, toolbars or + buttons.",
    "Use `look: \"document\"` when the blocks should read as one page, as in a document editor: no boxes, and each block's + and handle in the margin to its left. Leave about 64px of padding on that side for them."
  ],
  related: ["rich-text-editor", "sortable-list", "quiz-question", "flashcard", "toast", "menu"]
} satisfies Doc
