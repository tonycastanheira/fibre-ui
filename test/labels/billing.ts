import { Billing, billingLabels } from "../../ui/billing.ts"
import { type LabelFixture, noop } from "./fixture.ts"

export default {
  component: "billing",
  english: billingLabels,
  view: (h, labels) =>
    h.div.children(
      Billing(h, {
        key: "fixture",
        plan: { name: "Alpha", price: { amount: 4, currency: "USD", per: "learner-month" }, renews: new Date(2027, 0, 5) },
        usage: [
          { label: "Beta", used: 8, limit: 10 },
          { label: "Gamma", used: 3 },
          { label: "Delta", used: 1, limit: 4 }
        ],
        invoices: [
          { id: "a", date: new Date(2026, 10, 1), amount: 32, currency: "USD", status: "paid", href: "#a" },
          { id: "b", date: new Date(2026, 9, 1), amount: 32, currency: "USD", status: "open", href: "#b" },
          { id: "c", date: new Date(2026, 8, 1), amount: 32, currency: "USD", status: "failed", href: "#c" }
        ],
        onUpgrade: () => noop,
        onManage: () => noop,
        labels
      }),
      // Each banner, the empty table and a plan with no price.
      Billing(h, {
        key: "fixture-full",
        plan: { name: "Epsilon" },
        usage: [{ label: "Zeta", used: 2, limit: 2 }],
        invoices: [],
        labels
      })
    )
} satisfies LabelFixture
