import type { Html } from "effect/ui/html"
import { Badge, BadgeDot } from "#ui/badge"
import { CopyButton } from "#ui/copy-button"
import { DescriptionList } from "#ui/description-list"

export const meta = { title: "Rich details", about: "A detail can be any view: a badge, a link, or a value with a copy button." }

export default <Msg>(h: Html.H<Msg>) =>
  DescriptionList(h, {
    class: "w-full max-w-lg",
    items: [
      { term: "Invoice", details: h.span.class("inline-flex items-center gap-1").children("INV-10294", CopyButton(h, { key: "description-list-invoice", props: { text: "INV-10294", label: "Copy the invoice number" } })) },
      { term: "Status", details: Badge(h, { variant: "success" }).children(BadgeDot(h), "Paid") },
      { term: "Receipt", details: h.a.class("underline underline-offset-4").attr("href", "#receipt").children("receipt-10294.pdf") },
      { term: "Note", details: "Paid by bank transfer, two days after the due date. No late fee was charged." }
    ]
  })
