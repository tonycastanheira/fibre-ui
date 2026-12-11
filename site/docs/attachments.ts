import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Showing the files attached to a message, above the composer or in a sent message.",
    "Showing each file's upload progress, and saying in words when one failed.",
    "Letting people remove a file before they send."
  ],
  whenNotToUse: [
    { text: "Choosing files by dragging them onto an area.", instead: "file-drop" },
    { text: "A long list of documents with columns such as owner and date.", instead: "table" },
    { text: "One file's progress shown large, outside a message.", instead: "progress" }
  ],
  usage: `
import { Attachments, attachmentOf } from "#ui/attachments"

// In the model: \`attachments: Schema.Array(Attachment)\`.
// In the messages: \`Removed: { id: Schema.String }\`.
// When files arrive, keep only their facts: \`attachmentOf(file, id)\`,
// and send the \`File\` itself to a Command that uploads it.
Attachments(h, {
  items: model.attachments,
  onRemove: (id) => Msg.Removed({ id })
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to each file's remove button, in order. Only there with `onRemove`." },
    { keys: ["Enter"], action: "Presses the focused remove button. `Space` does the same." }
  ],
  accessibility: [
    "It is a list named \"Attachments\" (or `label`), so a screen reader says how many files there are. Each item reads its name and size, such as \"chart.png 47 KB\".",
    "A failed upload says \"Upload failed\" in words in place of the size, as well as turning red.",
    "While a file uploads, a `progressbar` named \"Uploading chart.png\" sits along the chip's bottom edge. With `progress`, it has `aria-valuenow` from 0 to 100; without it, no amount is given.",
    "Each remove button is named for its file, such as \"Remove chart.png\", and shows that name as a tooltip. The icons are `aria-hidden`.",
    "Removing a file leaves focus on the remove button now in its place, the next file's. Removing the last file in the row removes the button with focus, so focus falls to the page: move it somewhere useful in your update then, such as back to the composer with `chatComposerRef()`.",
    "Long names are cut with an ellipsis; the full name is in the `title` tooltip and is read in full by a screen reader."
  ],
  motion: "While a file uploads with no `progress`, a short bar slides along the bottom edge, once every 1.4s. It slides only with `motion-safe`, so with `prefers-reduced-motion: reduce` it stays still at a third of the width. With `progress`, the bar's width changes without a transition.",
  responsive: "Chips wrap onto new lines and are at most 240px wide each. The remove button is 24px square, the minimum target size WCAG asks for; don't make it smaller.",
  aiNotes: [
    "Pass `labels` to translate the list's name, the remove and upload names and \"Upload failed\", starting from `attachmentsLabels`, and `locale` to write the sizes' numbers for that language (\"1,5 KB\" in `pt-BR`).",
    "`items` is required. Each item needs `id`, `name`, `size` and `state`; `type` picks the icon and `progress` is from 0 to 1.",
    "Keep `File` objects out of the model. Store the facts from `attachmentOf(file, id)`, and update `state` and `progress` from the upload Command.",
    "Without `onRemove`, there are no remove buttons: leave it out for a message that has been sent.",
    "`formatBytes` writes sizes the way operating systems show them, in base 1024.",
    "Pass `labels` to translate \"Remove …\", \"Uploading …\" and \"Upload failed\"."
  ],
  related: ["chat-composer", "file-drop", "progress", "chat-message"]
} satisfies Doc
