import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Records with the same fields that people scan, compare or sort, such as invoices or members.",
    "Figures that line up in columns, with totals in a footer.",
    "A list of up to a few hundred rows, all drawn at once."
  ],
  whenNotToUse: [
    { text: "Thousands of rows, or a list that grows as people scroll.", instead: "virtual-list" },
    { text: "A sheet that scrolls both ways with many columns.", instead: "virtual-grid" },
    { text: "One record's fields, each a label and a value.", instead: "description-list" },
    { text: "Plans or products compared feature by feature.", instead: "comparison-table" },
    { text: "Laying out a page. A table is for data, and screen readers announce it as one." }
  ],
  usage: `
import { Table, TableBody, TableCaption, TableCell, TableContainer, TableHead, TableHeader, TableRow } from "#ui/table"

// In the model: \`invoices: Schema.Array(Schema.Struct({ id: Schema.String, client: Schema.String, amount: Schema.String }))\`.
TableContainer(h).children(
  Table(h).children(
    TableCaption(h).children("Invoices sent this month"),
    TableHeader(h).children(
      TableRow(h).children(
        TableHead(h).attr("scope", "col").children("Invoice"),
        TableHead(h).attr("scope", "col").children("Client"),
        TableHead(h, { class: "text-right" }).attr("scope", "col").children("Amount")
      )
    ),
    TableBody(h).children(
      ...model.invoices.map((invoice) =>
        TableRow(h).key(invoice.id).children(
          TableCell(h).children(invoice.id),
          TableCell(h).children(invoice.client),
          TableCell(h, { class: "text-right" }).children(invoice.amount)
        )
      )
    )
  )
)`,
  keyboard: [],
  accessibility: [
    "It's a native `<table>`, so a screen reader announces its size and reads each cell with its column header. Table navigation keys work as they do on any table.",
    "Give every `TableHead` `scope=\"col\"`, or `scope=\"row\"` for a header at the start of a row. The parts don't set it.",
    "Give the table a name with `TableCaption`, which it reads before the rows. Move the caption out of sight with `class: \"sr-only\"` if the page already has a heading for it.",
    "It takes no keys of its own; buttons, links and checkboxes in cells keep theirs.",
    "`TableRow`'s `selected` only shades the row with the brand's wash. It isn't announced, so put a checkbox in the row that says it's selected.",
    "`TableSortButton` draws an arrow for its `direction`, but the arrow isn't read. Set `aria-sort` on its `TableHead` to the same direction, so the column is announced as sorted. Name the button with the column's text.",
    "Hover and `striped` shading are light. Don't use them to carry meaning.",
    "`TableContainer` scrolls a wide or tall table, but isn't a Tab stop. When it can scroll and the cells hold nothing focusable, give it `tabindex=\"0\"`, `role=\"region\"` and an `aria-label`, so keyboard users can scroll it."
  ],
  motion: "A row's background changes over 150ms on hover. `TableSortButton`'s colour changes over 150ms, and its arrow turns over 150ms when the direction changes. With `prefers-reduced-motion: reduce`, Fibre's base styles make each change instant.",
  responsive: "Cells don't wrap, so a table wider than the screen scrolls sideways inside `TableContainer`. On a narrow screen, keep the first column short, right-align figures, and drop columns people don't need there. With a `max-h-*` class on the container and `sticky` on `TableHeader`, the header stays in view while the rows scroll. Header cells are 36px tall and body cells have 10px of padding above and below; at `size: \"sm\"` they are 32px and 6px, which is harder to tap.",
  aiNotes: [
    "Always wrap `Table` in `TableContainer`, so a wide table scrolls instead of overflowing the page.",
    "Chain `.attr(\"scope\", \"col\")` on each `TableHead`. Nothing sets it for you.",
    "Key body rows by the record's id: `TableRow(h).key(invoice.id)`.",
    "`sticky` on `TableHeader` needs a `max-h-*` class on `TableContainer`, or nothing scrolls under it.",
    "`TableSortButton` doesn't sort. Sort the rows in `update`, and pass the same direction to the button and to `aria-sort` on its `TableHead`.",
    "Add `class: \"whitespace-normal\"` to a cell that holds long text, or the table grows very wide."
  ],
  related: ["virtual-list", "virtual-grid", "description-list", "comparison-table"],
  options: {
    Table: {
      size: "`sm` makes the text 12px and the cells' padding and header height smaller. `default` when left out.",
      striped: "Shades every other body row."
    },
    TableHeader: {
      sticky: "Keeps the header at the top of a scrolling `TableContainer`, on the page's background."
    },
    TableRow: {
      selected: "Shades the row with the brand's wash. It's only visual: say it's selected another way, such as a checkbox."
    },
    TableSortButton: {
      direction: "The arrow it draws: `ascending`, `descending` or `none`, which shows a faint arrow. Match it to `aria-sort` on its `TableHead`. `none` when left out."
    }
  }
} satisfies Doc
