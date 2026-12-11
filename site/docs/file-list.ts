import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Under a file drop zone, to list the files a person added and how far the app has got with each.",
    "Uploads the server goes on working on after they arrive, such as reading a document page by page.",
    "A mix of files and web pages added by their address, each with its own state."
  ],
  whenNotToUse: [
    { text: "Picking files, or dropping them.", instead: "file-drop" },
    { text: "Attaching files to a chat message.", instead: "attachments" },
    { text: "One task's progress on its own, with no list around it.", instead: "progress" },
    { text: "Files a person can put in order by dragging.", instead: "sortable-list" }
  ],
  usage: `
import { Command } from "effect/ui"
import { HtmlCommand } from "effect/ui/html"
import { FileList, fileListFocusAfterRemove } from "#ui/file-list"

// In the model: \`items: ReadonlyArray<FileListItem>\`, updated as the server reports.
// In the update:
Removed: ($, { id }) => {
  const next = fileListFocusAfterRemove({ key: "sources", items: $.model.items, id })
  const model = { ...$.model, items: $.model.items.filter((item) => item.id !== id) }
  return next === undefined ? model : $.set(model).run(HtmlCommand.Focus.make({ ref: next }).pipe(Command.asNoop))
}

// In the view, under the drop zone:
FileList(h, {
  key: "sources",
  label: "Sources",
  items: model.items,
  onRemove: (id) => Msg.Removed({ id }),
  onRetry: (id) => Msg.Retried({ id })
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to each row's retry and remove buttons in turn." },
    { keys: ["Enter", "Space"], action: "Presses the focused retry or remove button." }
  ],
  accessibility: [
    "The list is a `ul` named by `label`, so a screen reader says its name and how many files it holds.",
    "Each row's state is in words, with an icon beside it, so it never rests on colour. A failed row also shows the app's error in the destructive colour, after \"Failed\".",
    "Each file type's icon is an image with a name, such as \"PDF\" or \"Web page\".",
    "Bars show only while a file is uploading or processing. Each is a `progressbar` named after its file, such as \"Onboarding handbook.pdf, uploading\". Without `progress` it is indeterminate and says no value.",
    "A polite live region says once when a file turns ready or fails, with the error. It says nothing as a bar moves, so a long upload doesn't talk over the person.",
    "The remove and retry buttons are 28px square, and their names include the file's name, such as \"Remove Onboarding handbook.pdf\".",
    "After a removal, move focus with `fileListFocusAfterRemove`: to the next row's remove button, or the one before when the last row went. When no row is left it returns `undefined`; focus the element before the list then, such as the file picker's button, so focus doesn't fall to the page.",
    "A long name is cut with an ellipsis and shown whole on hover. A screen reader always reads it whole."
  ],
  motion: "A bar's fill eases to its new width, and an indeterminate bar slides across its track. With `prefers-reduced-motion: reduce` the fill jumps and the sliding bar stands still.",
  responsive: "Rows fill their container's width. A long name shrinks and is cut short, so the size and buttons stay in view at 360px wide; the error and detail lines wrap. The buttons are 28px square, large enough for touch.",
  aiNotes: [
    "The list keeps no state: the app owns `items` and updates each row's `state`, `progress` and `error` as the server reports. Don't upload from the list; use `file-drop` to pick files and a command to send them.",
    "`progress` is from 0 to 1, not 0 to 100. Leave it out when the server can't say how far it has got.",
    "Give `error` in the app's words when `state` is `failed`; it is shown and announced.",
    "Leave `size` out for web pages. Sizes are formatted with `Intl.NumberFormat` in `locale`, such as `2,4 MB` for `pt-BR`.",
    "Pass `labels` and `locale` together for another language. `labels.kinds` names each type's icon.",
    "Call `fileListFocusAfterRemove` with the items before you remove the row, and run `HtmlCommand.Focus` with the ref it returns.",
    "An empty list draws nothing; the drop zone above says what to do."
  ],
  related: ["file-drop", "progress", "attachments", "button"]
} satisfies Doc
