import type { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { PricingTable } from "#ui/pricing-table"

export const meta = { title: "Two plans", about: "Two cards sit side by side from the `sm` breakpoint; the paid plan is `featured` with no badge." }

export default <Msg>(h: Html.H<Msg>) =>
  PricingTable(h, {
    headingLevel: 4,
    label: "Plans for a single ward",
    plans: [
      { id: "pricing-two-free", name: "Free", price: "€0", description: "For trying it on one ward.", features: ["One ward", "Five staff"], action: h.a.class(buttonVariants({ variant: "outline" })).attr("href", "#signup").children("Start free") },
      { id: "pricing-two-ward", name: "Ward", price: "€49", period: "a month", description: "For a ward running on it.", features: ["One ward", "Unlimited staff", "Reports"], action: h.a.class(buttonVariants({})).attr("href", "#signup").children("Start a trial"), featured: true }
    ]
  })
