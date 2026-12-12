import { Effect, Schema } from "effect"
import { TestClock } from "effect/testing"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { Billing, billingUsageLevel, formatBillingMoney } from "../ui/billing.ts"

const Msg = UiSchema.TaggedEnum({ Upgraded: {}, Managed: {} })

const Page = Html.component({
  name: "BillingPage",
  props: Schema.Struct({ locale: Schema.optional(Schema.String), used: Schema.Number }),
  model: Schema.Struct({ said: Schema.String }),
  message: Msg
}).make({
  init: () => ({ said: "" }),
  update: { Upgraded: () => ({ said: "upgrade" }), Managed: () => ({ said: "manage" }) },
  view: (h, model) =>
    h.main.children(
      h.output.attr("data-said", "").children(model.said),
      Billing(h, {
        key: "billing",
        plan: { name: "Team", price: { amount: 4, currency: h.props.locale === "pt-BR" ? "BRL" : "USD", per: "learner-month" }, renews: new Date(2027, 0, 5) },
        usage: [
          { label: "Active learners", used: h.props.used, limit: 10 },
          { label: "Courses", used: 1, limit: 5 },
          { label: "Admins", used: 2 }
        ],
        invoices: [
          { id: "nov", date: new Date(2026, 10, 1), amount: 32, currency: "USD", status: "paid", href: "/invoices/nov.pdf" },
          { id: "oct", date: new Date(2026, 9, 1), amount: 32, currency: "USD", status: "open", href: "/invoices/oct.pdf" },
          { id: "sep", date: new Date(2026, 8, 1), amount: 32, currency: "USD", status: "failed", href: "/invoices/sep.pdf" }
        ],
        onUpgrade: () => Msg.Upgraded(),
        onManage: () => Msg.Managed(),
        locale: h.props.locale
      })
    )
})

type Props = { readonly locale?: string; readonly used: number }

const mount = (props: Props) => HtmlPlay.make(Page, props)

const play = (
  steps: (p: Effect.Success<ReturnType<typeof mount>>) => Effect.Effect<void, unknown>,
  props: Props = { used: 5 }
) =>
  Effect.runPromise(
    mount(props).pipe(
      Effect.flatMap(steps),
      Effect.scoped,
      Effect.provide(TestHost.layer()),
      Effect.provide(TestClock.layer())
    ) as Effect.Effect<void>
  )

const attrsOf = (node: TestHost.TestNode): Record<string, string> => (node._tag === "Element" ? node.attrs : {})
// Intl puts a no-break space between "R$" and the amount.
const plain = (text: string) => text.replace(/ /g, " ")

describe("Billing", () => {
  test("writes the price in the locale's currency style", () => {
    expect(formatBillingMoney({ amount: 4, currency: "USD", locale: "en" })).toBe("$4.00")
    expect(plain(formatBillingMoney({ amount: 4, currency: "BRL", locale: "pt-BR" }))).toBe("R$ 4,00")
    // A code Intl refuses is written after the amount instead of throwing.
    expect(formatBillingMoney({ amount: 4, currency: "dollars", locale: "en" })).toBe("4.00 dollars")
  })

  test("the plan card shows the price per learner per month and the renewal date", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("heading", { name: "Team" })).toHaveCount(1)
        yield* p.expect(Locator.attr("data-price", "")).toHaveText("$4.00")
        yield* p.expect(Locator.text("per learner per month")).toHaveCount(1)
        yield* p.expect(Locator.text("Renews on January 5, 2027")).toHaveCount(1)
      }), { locale: "en-US", used: 5 }))

  test("in pt-BR the price is in reais", () =>
    play((p) =>
      Effect.sync(() => {
        const price = p.root.get(Locator.attr("data-price", ""))
        expect(plain(Locator.textOf(price))).toBe("R$ 4,00")
      }), { locale: "pt-BR", used: 5 }))

  test("each limited count is a meter with its value in words; a count with no limit is text", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("meter")).toHaveCount(2)
        yield* p.expect(HtmlLocator.role("meter", { name: "Active learners" })).toHaveAttribute("aria-valuetext", "5 of 10")
        yield* p.expect(Locator.text("2, no limit")).toHaveCount(1)
      })))

  test("no banner under 80%", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.attr("data-tone")).toHaveCount(0)
      }), { used: 7 }))

  test("a warning banner at 80%", () =>
    play((p) =>
      Effect.gen(function*() {
        const banner = HtmlLocator.role("region", { name: "Active learners: you're using 8 of 10" })
        yield* p.expect(banner).toHaveCount(1)
        yield* p.expect(banner).toHaveAttribute("data-tone", "warning")
        yield* p.expect(Locator.inside(banner, HtmlLocator.role("button", { name: "Upgrade" }))).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("meter", { name: "Active learners" })).toHaveAttribute("data-level", "medium")
      }), { used: 8 }))

  test("a stronger banner at 100%, and the meter says the limit is reached", () =>
    play((p) =>
      Effect.gen(function*() {
        const banner = HtmlLocator.role("region", { name: "Active learners: you've reached your limit, 10 of 10" })
        yield* p.expect(banner).toHaveCount(1)
        yield* p.expect(banner).toHaveAttribute("data-tone", "danger")
        yield* p.expect(Locator.attr("data-tone")).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("meter", { name: "Active learners" })).toHaveAttribute("aria-valuetext", "10 of 10, limit reached")
      }), { used: 10 }))

  test("billingUsageLevel", () => {
    expect(billingUsageLevel({ used: 7, limit: 10 })).toBe("normal")
    expect(billingUsageLevel({ used: 8, limit: 10 })).toBe("near")
    expect(billingUsageLevel({ used: 12, limit: 10 })).toBe("full")
    expect(billingUsageLevel({ used: 500 })).toBe("normal")
  })

  test("each invoice's status is in words, with a named Download link", () =>
    play((p) =>
      Effect.gen(function*() {
        const statuses = { nov: "Paid", oct: "Due", sep: "Payment failed" } as const
        yield* Effect.forEach(Object.entries(statuses), ([id, word]) =>
          p.expect(Locator.inside(Locator.attr("data-invoice", id), Locator.attr("data-status"))).toHaveText(word))
        const link = p.root.get(HtmlLocator.role("link", { name: "Download invoice of Nov 1, 2026" }))
        expect(attrsOf(link).href).toBe("/invoices/nov.pdf")
        expect(Locator.textOf(link)).toBe("Download")
        yield* p.expect(Locator.inside(Locator.attr("data-invoice", "nov"), Locator.tag("td"))).toHaveCount(4)
      }), { locale: "en-US", used: 5 }))

  test("Upgrade and Manage payment send their messages", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(HtmlLocator.role("button", { name: "Manage payment" }))
        yield* p.expect(Locator.attr("data-said", "")).toHaveText("manage")
        yield* p.click(HtmlLocator.role("button", { name: "Upgrade" }))
        yield* p.expect(Locator.attr("data-said", "")).toHaveText("upgrade")
      })))
})
