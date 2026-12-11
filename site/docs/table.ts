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
TableContainer(h, { label: "Invoices" }).children(
  Table(h).children(
    TableCaption(h).children("Invoices sent this month"),
    TableHeader(h).children(
      TableRow(h).children(
        TableHead(h).children("Invoice"),
        TableHead(h).children("Client"),
        TableHead(h, { class: "text-end" }).children("Amount")
      )
    ),
    TableBody(h).children(
      ...model.invoices.map((invoice) =>
        TableRow(h).key(invoice.id).children(
          TableHead(h, { scope: "row", class: "font-medium text-foreground" }).children(invoice.id),
          TableCell(h).children(invoice.client),
          TableCell(h, { class: "text-end" }).children(invoice.amount)
        )
      )
    )
  )
)`,
  keyboard: [
    { keys: ["Tab"], action: "With a `label`, moves focus to the table's box, so the arrow and page keys scroll it. Then to any links, buttons or checkboxes in the cells." }
  ],
  accessibility: [
    "It's a native `<table>`, so a screen reader announces its size and reads each cell with its column header. Table navigation keys work as they do on any table.",
    "`TableHead` is a `<th scope=\"col\">`. Pass `scope: \"row\"` for a header at the start of a row, such as each invoice's number.",
    "Give the table a name with `TableCaption`, which it reads before the rows. The caption sits above the table as a small label; move it out of sight with `class: \"sr-only\"` if the page already has a heading for it.",
    "`TableContainer` scrolls a wide or tall table. With a `label` it is a `region` with that name and a Tab stop, so keyboard users can scroll it and a screen reader says what they reached. Pass one whenever the table can scroll, since browsers may make a scrolling box focusable even without it.",
    "`TableRow`'s `selected` adds the brand's wash and a 2px brand bar at the row's start, so it doesn't rest on colour alone. It isn't announced: put a checkbox in the row that says it's selected.",
    "`TableSortButton` draws an arrow for its `direction`, and the sorted column's name turns to full strength. The arrow isn't read: pass the same direction to `sort` on its `TableHead`, which sets `aria-sort`, so the column is announced as sorted. Name the button with the column's text.",
    "`TableSortButton` is 28px tall, and keeps the theme's 2px focus outline.",
    "Hover and `striped` shading are light. Don't use them to carry meaning."
  ],
  motion: "A row's background changes over the theme's fast duration on hover, and so does `TableSortButton`'s colour. The sort arrow changes at once. With `prefers-reduced-motion: reduce`, each change is instant.",
  responsive: "Cells don't wrap, so a table wider than the screen scrolls sideways inside `TableContainer`. On a narrow screen, keep the first column short, right-align figures, and drop columns people don't need there. With a `max-h-*` class on the container and `sticky` on `TableHeader`, the header stays in view while the rows scroll. Header cells are 36px tall and body cells have 10px of padding above and below; at `size: \"sm\"` they are 32px and 6px, which is harder to tap.",
  aiNotes: [
    "Always wrap `Table` in `TableContainer`, so a wide table scrolls instead of overflowing the page, and give the container a `label` when it can scroll.",
    "`TableHead` sets `scope=\"col\"` itself; pass `scope: \"row\"` for row headers.",
    "Key body rows by the record's id: `TableRow(h).key(invoice.id)`.",
    "`sticky` on `TableHeader` needs a `max-h-*` class on `TableContainer`, or nothing scrolls under it.",
    "`TableSortButton` doesn't sort. Sort the rows in `update`, and pass the same direction to the button's `direction` and to `sort` on its `TableHead`.",
    "Set `size` and `striped` on `Table`; its headers and cells follow `size`.",
    "Add `class: \"whitespace-normal\"` to a cell that holds long text, or the table grows very wide."
  ],
  related: ["virtual-list", "virtual-grid", "description-list", "comparison-table"]
} satisfies Doc
