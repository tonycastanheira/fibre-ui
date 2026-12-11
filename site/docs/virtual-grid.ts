import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A table too big to draw at once in both directions, such as ten thousand rows by a hundred columns.",
    "A read-only sheet of data that people scroll through sideways as well as down.",
    "Rows and columns of fixed, known sizes, where the grid can work out positions without measuring."
  ],
  whenNotToUse: [
    { text: "A long list with one column, or rows that only scroll down.", instead: "virtual-list" },
    { text: "A table of a few hundred rows or fewer. Draw it in full: it is simpler and every row can be found with find-in-page.", instead: "table" },
    { text: "A spreadsheet where arrow keys move between cells. It has no cell navigation: its roles are `table`, not `grid`." },
    { text: "Rows whose height depends on their content. Sizes are fixed and nothing is measured." }
  ],
  usage: `
import { VirtualGrid } from "effect/ui/kit"
import {
  VirtualGridBody,
  VirtualGridCell,
  VirtualGridHeader,
  VirtualGridHeaderCell,
  VirtualGridRow,
  VirtualGridTable,
  VirtualGridViewport
} from "#ui/virtual-grid"

// \`sheet\` is the data, \`sheet.rows[row][column]\`; \`sheet.names[column]\` the column headings.
VirtualGrid(h, {
  key: "sheet",
  props: {
    rows: { count: sheet.rows.length, size: 32, initialCount: 20, firstPosition: 2 },
    columns: { count: sheet.names.length, size: 96, initialCount: 8 }
  },
  view: (virtualGrid) =>
    VirtualGridViewport(h, virtualGrid, { label: "Sheet" }).children(
      VirtualGridTable(h, virtualGrid).attr("aria-label", "Sheet").children(
        VirtualGridHeader(h).children(
          virtualGrid.columns.map((column) =>
            VirtualGridHeaderCell(h, virtualGrid, { index: column }).children(sheet.names[column])
          )
        ),
        VirtualGridBody(h, virtualGrid).children(
          virtualGrid.rows.map((row) =>
            VirtualGridRow(h, virtualGrid, { index: row }).children(
              virtualGrid.columns.map((column) =>
                VirtualGridCell(h, virtualGrid, { index: column }).children(sheet.rows[row]?.[column])
              )
            )
          )
        )
      )
    )
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the scrolling box while its rows overflow, then to any links or buttons in the rendered cells." },
    { keys: ["ArrowDown"], action: "With the box focused, the browser scrolls it down. The other arrow keys, `PageDown`, `PageUp`, `Home` and `End` scroll it as any scroll box does. They don't move between cells." }
  ],
  accessibility: [
    "The table has `role=\"table\"` with `aria-rowcount` and `aria-colcount` for the whole grid, rows have `role=\"row\"` and `aria-rowindex`, and cells `role=\"cell\"` and `aria-colindex`. So a screen reader can give each cell's row and column in the whole grid, though only a few rows exist in the page.",
    "The header is row 1, with `role=\"columnheader\"` on its cells. Pass `firstPosition: 2` on `rows` so the data rows count from 2.",
    "The scrolling box takes focus while its rows overflow, so keyboard users can scroll it. It is a `region` named by its `label`, so a screen reader says what was focused. Without a `label` it is named \"Scrolling table\", which says little, so pass one.",
    "The box is a Tab stop only while its rows overflow. A grid that scrolls only sideways can't be scrolled from the keyboard unless a cell holds something focusable.",
    "The header row stays at the top of the box while the rows scroll under it.",
    "Name the table with `aria-label` or `aria-labelledby` on `VirtualGridTable`.",
    "Rows and columns that aren't rendered aren't in the page, so find-in-page and a screen reader's own table navigation reach only what is near the view. Offer search or filters for large data.",
    "A focused element in a cell stays rendered while the grid scrolls, so focus is never lost to windowing. Removing the focused cell moves focus to the one now in its place.",
    "The focused box shows the theme's 2px focus outline, drawn just inside its border so nothing around it clips it."
  ],
  motion: "A row's background changes over the theme's fast duration on hover. Scrolling is the browser's own. With `prefers-reduced-motion: reduce`, the hover change is instant.",
  responsive: "The box fills the width of its container and is 320px tall unless `class` sets another height. It scrolls both ways, by touch too, and keeps the scroll inside itself (`overscroll-contain`). Cells keep their fixed widths and truncate their text, so on a narrow screen people scroll sideways rather than seeing columns squeeze.",
  aiNotes: [
    "`rows` and `columns` each need `size`, the exact height of a row or width of a column in pixels, and `count`. Use `sizes` for a different size per index.",
    "Draw a `VirtualGridRow` only for each index in `virtualGrid.rows`, and a `VirtualGridCell` only for each index in `virtualGrid.columns`, in order. Never map over the whole data set.",
    "The viewport needs a bounded height. It is 320px by default; set another with `class`, such as `h-[60vh]`.",
    "Pass `label` to `VirtualGridViewport` in the page's language, such as \"Invoices\": the English \"Scrolling table\" is read out when it is left out.",
    "With `VirtualGridHeader`, pass `firstPosition: 2` on `rows`, and draw a `VirtualGridHeaderCell` for each index in `virtualGrid.columns` so the headings line up.",
    "Pass `key` to rows and cells when the data has stable ids; the index is used otherwise.",
    "Pass `label` to `VirtualGridViewport` rather than chaining `role` and `aria-label`.",
    "Don't add your own mount to `VirtualGridTable`: the kit's mount is on it."
  ],
  related: ["virtual-list", "table", "scroll-area"]
} satisfies Doc
