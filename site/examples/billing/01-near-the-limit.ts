import type { Html } from "effect/ui/html"
import { Billing } from "#ui/billing"

export const meta = {
  title: "Near the limit",
  about: "At 80% of a limit the block shows a warning banner with its own Upgrade button. Leave out `limit` for a count the plan doesn't cap."
}

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("w-full max-w-3xl").children(
    Billing(h, {
      key: "example-near",
      plan: { name: "Team", price: { amount: 4, currency: "USD", per: "learner-month" }, renews: new Date(2027, 1, 14) },
      usage: [
        { label: "Active learners", used: 41, limit: 50 },
        { label: "Courses", used: 6, limit: 20 },
        { label: "Admins", used: 3 }
      ],
      invoices: [
        { id: "in_1104", date: new Date(2026, 10, 14), amount: 164, currency: "USD", status: "open", href: "#invoice-1104" },
        { id: "in_1003", date: new Date(2026, 9, 14), amount: 152, currency: "USD", status: "paid", href: "#invoice-1003" },
        { id: "in_0902", date: new Date(2026, 8, 14), amount: 152, currency: "USD", status: "paid", href: "#invoice-0902" }
      ]
    })
  )
