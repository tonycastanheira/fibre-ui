import type { Html } from "effect/ui/html"
import { Faq } from "#ui/faq"

export const meta = { title: "Answers with links and lists", about: "An `answer` is any markup. `open` names the question that starts open." }

export default <Msg>(h: Html.H<Msg>) =>
  Faq(h, {
    headingLevel: 4,
    exclusive: true,
    name: "faq-example-billing",
    open: "faq-example-pay",
    class: "w-full max-w-lg",
    items: [
      {
        id: "faq-example-pay",
        question: "How can patients pay?",
        answer: h.ul.class("m-0 grid list-disc gap-1 ps-5").children(
          h.li.children("By card, from the link on the invoice"),
          h.li.children("By bank transfer, quoting the invoice number"),
          h.li.children("At the front desk")
        )
      },
      {
        id: "faq-example-refund",
        question: "How do I refund an invoice?",
        answer: h.p.class("m-0").children(
          "Open the invoice and choose Refund. See ",
          h.a.class("text-brand underline underline-offset-4").attr("href", "#refunds").children("the refunds guide"),
          " for part refunds."
        )
      }
    ]
  })
