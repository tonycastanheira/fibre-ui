import type { Html } from "effect/ui/html"
import { StatsBand } from "#ui/stats-band"

export const meta = { title: "Under a heading", about: "A heading and a sentence say what the numbers are about and when they were counted." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid w-full gap-4").children(
    h.div.class("grid gap-1 text-center").children(
      h.h4.class("m-0 text-lg font-semibold").children("Billing in 2026"),
      h.p.class("m-0 text-[13px] text-muted-foreground").children("Across every practice, to 30 November.")
    ),
    StatsBand(h, {
      stats: [
        { value: "38,410", label: "Invoices sent" },
        { value: "96%", label: "Paid within 30 days" },
        { value: "2.1 days", label: "Average time to pay" }
      ]
    })
  )
