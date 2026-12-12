import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Check } from "lucide"
import { cn } from "#lib/cn"
import { Icon } from "#ui/icon"

/** A price as an amount and an ISO 4217 currency code, such as `{ amount: 12, currency: "BRL" }`, written for the table's `locale`. */
export interface PlanPrice {
  readonly amount: number
  readonly currency: string
}

/**
 * One plan. `action` is its button or link, such as the `Button` or an `<a>`
 * with `buttonVariants`. `price` is text shown as given, such as "Free", or a
 * `PlanPrice` the table writes for its `locale`.
 */
export interface Plan<Msg> {
  readonly id: string
  readonly name: string
  readonly price: string | PlanPrice
  readonly period?: string | undefined
  readonly description?: string | undefined
  readonly features: ReadonlyArray<string>
  readonly action: View.Input<Msg>
  readonly featured?: boolean | undefined
  readonly badge?: string | undefined
}

/**
 * Plans side by side, each a card with its price, what it includes and its
 * button; one can be `featured`. Each card is a list item named by its plan,
 * and the badge ("Most popular") is part of the card's text, not just a
 * colour.
 */
export const PricingTable = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Names the list of plans for a screen reader, such as "Plans". Not shown. */
    readonly label: string
    /** The plans, in the order shown. Each `id` must be unique on the page: it makes the id of the plan's heading. */
    readonly plans: ReadonlyArray<Plan<Msg>>
    /** The level of each plan's heading, to fit the page's outline. 3 when left out. */
    readonly headingLevel?: 2 | 3 | 4 | undefined
    /** A BCP 47 tag, such as "pt-BR", for writing a price given as an amount and currency. The browser's when left out. */
    readonly locale?: string | undefined
    readonly class?: string | undefined
  }
) => {
  // Whole amounts are written without decimals, as prices usually are.
  const price = (value: string | PlanPrice) =>
    typeof value === "string" ? value : new Intl.NumberFormat(options.locale, {
      style: "currency",
      currency: value.currency,
      ...(Number.isInteger(value.amount) ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {})
    }).format(value.amount)
  const heading = { 2: h.h2, 3: h.h3, 4: h.h4 }[options.headingLevel ?? 3]
  return h.ul.attr("role", "list").class(cn(
    "m-0 grid list-none items-stretch gap-4 p-0 sm:grid-cols-2",
    options.plans.length >= 3 ? "lg:grid-cols-3" : "",
    options.class
  )).attr("aria-label", options.label).children(
    ...options.plans.map((plan) =>
      h.li.key(plan.id).class(cn(
        "relative flex flex-col gap-4 rounded-xl border bg-card p-6 text-[13px]",
        plan.featured === true ? "border-brand ring-1 ring-brand" : ""
      )).attrs({ "aria-labelledby": `plan-${plan.id}` }).children(
        h.div.class("flex items-center justify-between gap-2").children(
          heading.attr("id", `plan-${plan.id}`).class("m-0 text-base font-semibold").children(plan.name),
          plan.badge === undefined
            ? ""
            : h.span.class("rounded-full bg-brand px-2 py-0.5 text-[11px] font-medium text-brand-foreground").children(plan.badge)
        ),
        plan.description === undefined ? "" : h.p.class("m-0 text-muted-foreground").children(plan.description),
        h.p.class("m-0 flex items-baseline gap-1").children(
          h.span.class("text-3xl font-semibold tracking-tight tabular-nums").children(price(plan.price)),
          plan.period === undefined ? "" : h.span.class("text-muted-foreground").children(plan.period)
        ),
        h.div.class("grid").children(plan.action),
        h.ul.attr("role", "list").class("m-0 grid list-none gap-2 border-t p-0 pt-4").children(
          // Keyed by place, so two features with the same words still both show.
          ...plan.features.map((feature, index) =>
            h.li.key(String(index)).class("flex gap-2").children(
              Icon(h, { icon: Check, class: "mt-0.5 size-3.5 shrink-0 text-brand" }),
              feature
            )
          )
        )
      )
    )
  )
}
