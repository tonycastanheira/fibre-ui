import type { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { PricingTable } from "#ui/pricing-table"

export const meta = { title: "A badge without featuring", about: "A `badge` can call out a saving on any card; only `featured` draws the ring." }

export default <Msg>(h: Html.H<Msg>) =>
  PricingTable(h, {
    headingLevel: 4,
    label: "Billing periods",
    plans: [
      { id: "pricing-badge-monthly", name: "Monthly", price: "€12", period: "a person a month", features: ["Cancel any time"], action: h.a.class(buttonVariants({ variant: "outline" })).attr("href", "#checkout").children("Pay monthly") },
      { id: "pricing-badge-yearly", name: "Yearly", price: "€115", period: "a person a year", badge: "Save 20%", features: ["Two months free", "Invoiced once"], action: h.a.class(buttonVariants({ variant: "outline" })).attr("href", "#checkout").children("Pay yearly") }
    ]
  })
