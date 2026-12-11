import { PricingTable } from "../../ui/pricing-table.ts"
import type { LabelFixture } from "./fixture.ts"

// The table has no words of its own: every name, price and feature is the
// caller's, and a price given as an amount is written for `locale`.
export default {
  component: "pricing-table",
  english: {},
  view: (h) =>
    PricingTable(h, {
      label: "Lorem",
      locale: "pt-BR",
      plans: [
        { id: "a", name: "Alpha", price: "Ipsum", features: ["Dolor"], action: h.button.children("Sit") },
        { id: "b", name: "Beta", price: { amount: 49.9, currency: "BRL" }, period: "Amet", features: ["Elit"], action: "", featured: true, badge: "Magna" }
      ]
    })
} satisfies LabelFixture
