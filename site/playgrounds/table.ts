import { Table, TableBody, TableCaption, TableCell, TableContainer, TableHead, TableHeader, TableRow, type TableSize } from "#ui/table"
import { options, playground } from "../playground.ts"

const sizes: ReadonlyArray<TableSize> = ["default", "sm"]

const rows = [
  { id: "INV-0041", client: "Harbour Clinic", due: "2 Dec", amount: "£1,200.00" },
  { id: "INV-0042", client: "Riverside Practice", due: "9 Dec", amount: "£860.00" },
  { id: "INV-0043", client: "Hillcrest Care", due: "16 Dec", amount: "£2,340.00" },
  { id: "INV-0044", client: "Northgate Surgery", due: "23 Dec", amount: "£415.50" }
] as const

export default playground({
  name: "table",
  controls: [
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "toggle", name: "striped", label: "Striped", initial: false },
    { kind: "toggle", name: "selected", label: "Second row selected", initial: false },
    { kind: "text", name: "caption", label: "Caption", initial: "Invoices due this month" }
  ],
  render: (h, values) =>
    TableContainer(h, { label: "Invoices due this month", class: "w-full max-w-lg rounded-lg border bg-card" }).children(
      Table(h, { size: sizes.find((each) => each === values.text("size")) ?? "default", striped: values.on("striped") }).children(
        TableCaption(h).children(values.text("caption")),
        TableHeader(h).children(
          TableRow(h).children(
            TableHead(h).children("Invoice"),
            TableHead(h).children("Client"),
            TableHead(h).children("Due"),
            TableHead(h, { class: "text-end" }).children("Amount")
          )
        ),
        TableBody(h).children(
          rows.map((row, index) =>
            TableRow(h, { selected: values.on("selected") && index === 1 }).key(row.id).children(
              TableHead(h, { scope: "row", class: "font-medium text-foreground" }).children(row.id),
              TableCell(h).children(row.client),
              TableCell(h).children(row.due),
              TableCell(h, { class: "text-end" }).children(row.amount)
            )
          )
        )
      )
    ),
  code: (values) => {
    const table = options({ size: values.text("size"), striped: values.on("striped") }, { size: "default" })
    return `TableContainer(h, { label: "Invoices due this month" }).children(
  Table(h${table === "" ? "" : `, ${table}`}).children(
    TableCaption(h).children(${JSON.stringify(values.text("caption"))}),
    TableHeader(h).children(
      TableRow(h).children(
        TableHead(h).children("Invoice"),
        TableHead(h).children("Client"),
        TableHead(h).children("Due"),
        TableHead(h, { class: "text-end" }).children("Amount")
      )
    ),
    TableBody(h).children(
      invoices.map((invoice) =>
        TableRow(h${values.on("selected") ? ", { selected: invoice.id === model.selected }" : ""}).key(invoice.id).children(
          TableHead(h, { scope: "row", class: "font-medium text-foreground" }).children(invoice.id),
          TableCell(h).children(invoice.client),
          TableCell(h).children(invoice.due),
          TableCell(h, { class: "text-end" }).children(invoice.amount)
        )
      )
    )
  )
)`
  }
})
