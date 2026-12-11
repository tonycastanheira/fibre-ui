import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Letting someone put a short list in their own order, such as priorities, steps or columns to show.",
    "Reordering that must work by keyboard, touch and screen reader, not only by mouse."
  ],
  whenNotToUse: [
    { text: "Ordering items by a value, such as date or name: let people sort a table instead.", instead: "table" },
    { text: "Long lists of hundreds of rows.", instead: "virtual-list" },
    { text: "Nested items that move between levels.", instead: "tree-view" }
  ],
  usage: `
import { SortableList } from "#ui/sortable-list"

// In the model: \`rows: Schema.Array(Schema.Struct({ id: Schema.String, label: Schema.String }))\`.
// In the messages: \`Reordered: { from: Schema.Number, to: Schema.Number }\`.
// In update: const rows = [...model.rows]; rows.splice(to, 0, ...rows.splice(from, 1))
SortableList(h, {
  key: "priorities",
  label: "Priorities",
  rows: model.rows,
  onReorder: ({ from, to }) => Msg.Reordered({ from, to })
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves between the rows' handles. Each handle is a button and its own Tab stop." },
    { keys: ["Space"], action: "On a handle, picks its row up. Pressed again on the same handle, drops the row where the line shows; pressed on another row's handle, drops it at that row's place. `Enter` does the same." },
    { keys: ["ArrowDown"], action: "While a row is picked up, moves where it will land down by one. It stops at the end; it doesn't wrap." },
    { keys: ["ArrowUp"], action: "While a row is picked up, moves where it will land up by one. It stops at the start." },
    { keys: ["Home"], action: "While a row is picked up, moves where it will land to the start. `End` moves it to the end." },
    { keys: ["Escape"], action: "Cancels the move and leaves the row where it was. Moving focus away also cancels it." }
  ],
  accessibility: [
    "It's the kit's `SortableList`: a list named by `label`, with a handle button in each row named \"Move <row label>\".",
    "Every step is said through a polite live region: \"Ship v2 picked up, 2 of 5. Use the arrow keys to move it, Enter to drop it, Escape to cancel.\", then \"3 of 5.\" as it moves, and \"Ship v2 dropped, 3 of 5.\" Translate these with `labels`.",
    "The handle being moved has `aria-pressed=\"true\"`, so a screen reader says it's pressed.",
    "A touch screen reader user double-taps a row's handle, swipes to another row and double-taps that row's handle to drop it there.",
    "After a drop by keyboard, focus stays on the moved row's handle. After a drop by mouse or touch, focus doesn't move.",
    "Where the row will land is shown by a 2px line in the focus ring colour, and the moved row gets a ring-coloured border, so the move doesn't rely on the row's position alone.",
    "When `disabled`, the handles can't be used and the list fades to 60% opacity. Say why nearby."
  ],
  motion: "While dragged, a row follows the pointer with a shadow under it; the other rows stay put and a line shows where it will land. Nothing animates on its own: the row drops into place at once, so there is nothing for `prefers-reduced-motion` to slow.",
  responsive: "Rows fill the width they're given. On a touch screen, drag a row by its handle; the handles don't scroll the page, so people can still scroll by touching the rest of the row. Each handle is 28px square, so give rows enough height to tap it. Dragging near the edge of a scrolling box or the screen scrolls it.",
  aiNotes: [
    "`key`, `label`, `rows` and `onReorder` are required. Each row needs a unique `id`.",
    "You own the order. Apply `{ from, to }` by splicing the row out at `from` and in at `to`; the list doesn't change on its own.",
    "`label` on each row names its handle and is read out as it moves, so make it the row's real name even when `row` draws richer content.",
    "Don't put the list somewhere that clips it, such as a box with `overflow: hidden`: the dragged row would be cut off.",
    "Don't add a second drag handler to the rows."
  ],
  related: ["virtual-list", "tree-view", "table", "checkbox-group"]
} satisfies Doc
