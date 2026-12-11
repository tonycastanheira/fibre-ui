import type { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { Table, TableBody, TableCaption, TableCell, TableContainer, TableHead, TableHeader, TableRow } from "#ui/table"

export const meta = { title: "No rows yet", about: "Keep the header so people see what will be listed, and put the message in one cell that spans every column." }

export default <Msg>(h: Html.H<Msg>) =>
  TableContainer(h, { class: "w-full max-w-lg rounded-lg border bg-card" }).children(
    Table(h).children(
      TableCaption(h).children("Draft invoices"),
      TableHeader(h).children(
        TableRow(h).children(
          TableHead(h).children("Invoice"),
          TableHead(h).children("Client"),
          TableHead(h, { class: "text-end" }).children("Amount")
        )
      ),
      TableBody(h).children(
        TableRow(h, { class: "hover:bg-transparent" }).children(
          TableCell(h, { class: "py-8 text-center whitespace-normal text-muted-foreground" }).attr("colspan", "3").children(
            h.p.class("m-0 mb-3").children("No drafts. Invoices you start but don't send are kept here."),
            h.a.attr("href", "#new-invoice").class(buttonVariants({ variant: "outline", size: "sm" })).children("New invoice")
          )
        )
      )
    )
  )
