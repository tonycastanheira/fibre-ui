import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Billing } from "#ui/billing"
import { playground } from "../playground.ts"

const learners = ["4", "16", "20"] as const
const currencies = ["USD", "BRL", "EUR"] as const
const locales = ["en-US", "pt-BR", "de-DE"] as const

const Message = UiSchema.TaggedEnum({ Upgrade: {}, ManagePayment: {} })

// The buttons send messages the preview ignores: an app would send the
// browser to its plans page and to the payment provider.
const Demo = Html.component({
  name: "PlaygroundBilling",
  props: Schema.Struct({
    used: Schema.Number,
    currency: Schema.String,
    locale: Schema.String,
    free: Schema.Boolean,
    invoices: Schema.Boolean
  }),
  model: Schema.Struct({}),
  message: Message
}).make({
  init: () => ({}),
  update: { Upgrade: ($) => $.model, ManagePayment: ($) => $.model },
  view: (h) => {
    const { currency } = h.props
    return h.div.class("w-full max-w-3xl").children(
      Billing(h, {
        key: "billing-playground",
        locale: h.props.locale,
        plan: h.props.free
          ? { name: "Starter" }
          : { name: "Growth", price: { amount: 6.5, currency, per: "learner-month" }, renews: new Date(2027, 4, 20) },
        usage: [
          { label: "Learners", used: h.props.used, limit: 20 },
          { label: "Courses", used: 2, limit: 10 }
        ],
        invoices: h.props.invoices
          ? [
            { id: "pg-2", date: new Date(2026, 10, 20), amount: 104, currency, status: "paid", href: "#playground-invoice-2" },
            { id: "pg-1", date: new Date(2026, 9, 20), amount: 97.5, currency, status: "failed", href: "#playground-invoice-1" }
          ]
          : [],
        onUpgrade: () => Message.Upgrade(),
        onManage: () => Message.ManagePayment()
      })
    )
  }
})

export default playground({
  name: "billing",
  controls: [
    { kind: "choice", name: "used", label: "Learners of 20", options: learners, initial: "16" },
    { kind: "choice", name: "currency", label: "Currency", options: currencies, initial: "USD" },
    { kind: "choice", name: "locale", label: "Locale", options: locales, initial: "en-US" },
    { kind: "toggle", name: "free", label: "Free plan", initial: false },
    { kind: "toggle", name: "invoices", label: "Invoices", initial: true }
  ],
  render: (h, values) =>
    Demo(h, {
      key: "billing-playground-demo",
      props: {
        used: Number(values.text("used")),
        currency: values.text("currency"),
        locale: values.text("locale"),
        free: values.on("free"),
        invoices: values.on("invoices")
      }
    }),
  code: (values) => {
    const currency = JSON.stringify(values.text("currency"))
    const plan = values.on("free")
      ? `{ name: "Starter" }`
      : `{ name: "Growth", price: { amount: 6.5, currency: ${currency}, per: "learner-month" }, renews: new Date(2027, 4, 20) }`
    const invoices = values.on("invoices")
      ? `[
    { id: "pg-2", date: new Date(2026, 10, 20), amount: 104, currency: ${currency}, status: "paid", href: "/invoices/pg-2.pdf" },
    { id: "pg-1", date: new Date(2026, 9, 20), amount: 97.5, currency: ${currency}, status: "failed", href: "/invoices/pg-1.pdf" }
  ]`
      : "[]"
    return `Billing(h, {
  key: "billing",
  locale: ${JSON.stringify(values.text("locale"))},
  plan: ${plan},
  usage: [
    { label: "Learners", used: ${values.text("used")}, limit: 20 },
    { label: "Courses", used: 2, limit: 10 }
  ],
  invoices: ${invoices},
  onUpgrade: () => Msg.Upgrade(),
  onManage: () => Msg.ManagePayment()
})`
  }
})
