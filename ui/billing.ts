import { Effect, Stream } from "effect"
import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Meter } from "effect/ui/kit"
import { ArrowUpRight, CreditCard, Download } from "lucide"
import { cn } from "#lib/cn"
import { Badge, BadgeDot, type BadgeVariant } from "#ui/badge"
import { Banner } from "#ui/banner"
import { Button } from "#ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "#ui/card"
import { Icon } from "#ui/icon"
import { MeterIndicator, MeterLabel, type MeterLevel, MeterRoot, MeterTrack, MeterValue } from "#ui/meter"
import { Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow } from "#ui/table"

// After an upgrade the app drops the banner, and its Upgrade button with it,
// so focus would go to the page. It goes to the plan's own Upgrade button,
// or else to the first button left.
const KeepFocus = Mount.make("fibre/BillingKeepFocus", {}, (box: HTMLElement) =>
  Stream.callback<never>(() =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const focusout = (event: FocusEvent) => {
          const left = event.target
          const root = box.parentElement
          if (!(left instanceof HTMLElement) || event.relatedTarget !== null || root === null) return
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              const now = document.activeElement
              if (left.isConnected || !root.isConnected || (now !== null && now !== document.body)) return
              const next = root.querySelector<HTMLElement>("[data-billing-upgrade=plan]") ?? root.querySelector<HTMLElement>("button, a[href]")
              next?.focus()
            })
          )
        }
        box.addEventListener("focusout", focusout)
        return focusout
      }),
      (focusout) => Effect.sync(() => box.removeEventListener("focusout", focusout))
    )
  ).pipe(Stream.runDrain, Effect.as(Component.noop)))

/** An amount of money and its ISO 4217 currency code, such as `{ amount: 4, currency: "BRL" }`. */
export type BillingMoney = {
  readonly amount: number
  readonly currency: string
}

/** The plan the organisation is on. */
export type BillingPlan = {
  /** The plan's name, such as "Team". */
  readonly name: string
  /** What it costs. `per: "learner-month"` adds "per learner per month" after the price. Left out, the plan shows as free. */
  readonly price?: (BillingMoney & { readonly per?: "learner-month" | undefined }) | undefined
  /** When the plan next renews. Left out, no renewal line is shown. */
  readonly renews?: Date | undefined
}

/** One thing the plan counts, such as active learners. */
export type BillingUsage = {
  /** What is counted, such as "Active learners". It names the meter. */
  readonly label: string
  /** How many are in use. */
  readonly used: number
  /** How many the plan allows. Left out, there is no limit and no meter is drawn. */
  readonly limit?: number | undefined
}

/** Where an invoice stands: paid, waiting to be paid, or a payment that failed. */
export type BillingInvoiceStatus = "paid" | "open" | "failed"

/** One invoice in the table. */
export type BillingInvoice = BillingMoney & {
  /** Unique in the list. */
  readonly id: string
  /** The day it was issued. */
  readonly date: Date
  readonly status: BillingInvoiceStatus
  /** Where its PDF downloads from. */
  readonly href: string
}

/** Every piece of text the block shows or says to a screen reader. Pass your own to translate it. */
export type BillingLabels = {
  /** Above the plan's name. */
  readonly currentPlan: string
  /** Shown in place of a price when the plan has none. */
  readonly free: string
  /** After the price when it is per learner per month. */
  readonly perLearnerMonth: string
  /** The renewal line; `date` is already written for the locale. */
  readonly renews: (options: { readonly date: string }) => string
  readonly upgrade: string
  readonly manage: string
  /** The usage card's heading. */
  readonly usage: string
  /** A meter's value; `used` and `limit` are already written for the locale. */
  readonly usageOf: (options: { readonly used: string; readonly limit: string }) => string
  /** A meter's value once the limit is reached. */
  readonly usageAtLimit: (options: { readonly used: string; readonly limit: string }) => string
  /** The value of a count with no limit. */
  readonly usageNoLimit: (options: { readonly used: string }) => string
  /** The warning banner's title, at 80% of a limit. `label` is the usage's own label. */
  readonly nearLimit: (options: { readonly label: string; readonly used: string; readonly limit: string }) => string
  /** The warning banner's detail. */
  readonly nearLimitDetail: string
  /** The stronger banner's title, at or over a limit. */
  readonly atLimit: (options: { readonly label: string; readonly used: string; readonly limit: string }) => string
  /** The stronger banner's detail. */
  readonly atLimitDetail: string
  /** The invoices card's heading. */
  readonly invoices: string
  /** Shown when there are no invoices yet. */
  readonly noInvoices: string
  readonly date: string
  readonly amount: string
  readonly status: string
  /** The header over the download links. */
  readonly file: string
  /** Each status's words in its badge. */
  readonly statuses: { readonly [Status in BillingInvoiceStatus]: string }
  /** A download link's visible text. */
  readonly download: string
  /** A download link's full name for a screen reader; start it with `download`'s words. `date` is already written. */
  readonly downloadInvoice: (options: { readonly date: string }) => string
}

/** The English defaults. */
export const billingLabels: BillingLabels = {
  currentPlan: "Current plan",
  free: "Free",
  perLearnerMonth: "per learner per month",
  renews: ({ date }) => `Renews on ${date}`,
  upgrade: "Upgrade",
  manage: "Manage payment",
  usage: "Usage",
  usageOf: ({ limit, used }) => `${used} of ${limit}`,
  usageAtLimit: ({ limit, used }) => `${used} of ${limit}, limit reached`,
  usageNoLimit: ({ used }) => `${used}, no limit`,
  nearLimit: ({ label, limit, used }) => `${label}: you're using ${used} of ${limit}`,
  nearLimitDetail: "You're close to your plan's limit. Upgrade to make room.",
  atLimit: ({ label, limit, used }) => `${label}: you've reached your limit, ${used} of ${limit}`,
  atLimitDetail: "Nothing more can be added until you upgrade.",
  invoices: "Invoices",
  noInvoices: "No invoices yet.",
  date: "Date",
  amount: "Amount",
  status: "Status",
  file: "Invoice",
  statuses: { paid: "Paid", open: "Due", failed: "Payment failed" },
  download: "Download",
  downloadInvoice: ({ date }) => `Download invoice of ${date}`
}

/** How close a count is to its limit: under 80%, from 80%, or at the limit and over. */
export type BillingUsageLevel = "normal" | "near" | "full"

/** How close `used` is to `limit`: `full` at or over it, `near` from 80%, `normal` otherwise or with no limit. */
export const billingUsageLevel = (usage: { readonly used: number; readonly limit?: number | undefined }): BillingUsageLevel =>
  usage.limit === undefined
    ? "normal"
    : usage.used >= usage.limit
    ? "full"
    : usage.used >= usage.limit * 0.8
    ? "near"
    : "normal"

const meterLevel: Record<BillingUsageLevel, MeterLevel | undefined> = { normal: undefined, near: "medium", full: "high" }

const statusVariant: Record<BillingInvoiceStatus, BadgeVariant> = { paid: "success", open: "warning", failed: "destructive" }

/** A price written for `locale` in the currency's style, such as `$4.00` in English or `R$ 4,00` in `pt-BR`. */
export const formatBillingMoney = (options: BillingMoney & { readonly locale?: string | undefined }): string => {
  // Intl throws on a code that isn't three letters, which would blank the block:
  // the amount is then written as a number followed by the code as given.
  try {
    return new Intl.NumberFormat(options.locale, { style: "currency", currency: options.currency }).format(options.amount)
  } catch {
    return `${new Intl.NumberFormat(options.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(options.amount)} ${options.currency}`
  }
}

/**
 * The Plan and billing block: the current plan in a card with its price,
 * renewal date, Upgrade and "Manage payment" buttons; a meter for each count
 * the plan limits; and the invoices, each with its status in words and a
 * Download link. When a count reaches 80% of its limit a warning banner
 * says so above it all, and a danger banner once it reaches the limit. The
 * banner names the fullest count only.
 */
export const Billing = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: it keys the meters. */
    readonly key: string
    /** The plan the organisation is on. */
    readonly plan: BillingPlan
    /** What the plan counts, in the order shown. */
    readonly usage: ReadonlyArray<BillingUsage>
    /** The invoices, newest first. */
    readonly invoices: ReadonlyArray<BillingInvoice>
    /** The message the Upgrade buttons send. Left out, there is no Upgrade button. */
    readonly onUpgrade?: (() => Msg) | undefined
    /** The message "Manage payment" sends, such as one that sends the browser to the payment provider. Left out, there is no button. */
    readonly onManage?: (() => Msg) | undefined
    /** The level of the cards' headings, to fit the page's outline. 3 when left out. */
    readonly headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined
    /** A BCP 47 tag, such as "pt-BR", for prices, counts and dates. The browser's when left out. */
    readonly locale?: string | undefined
    /** Your own words for any of the text. English when left out. */
    readonly labels?: Partial<BillingLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...billingLabels, ...options.labels }
  const count = new Intl.NumberFormat(options.locale)
  const longDate = new Intl.DateTimeFormat(options.locale, { dateStyle: "long" })
  const shortDate = new Intl.DateTimeFormat(options.locale, { dateStyle: "medium" })
  const money = (value: BillingMoney) => formatBillingMoney({ ...value, locale: options.locale })
  const written = (usage: BillingUsage) => ({
    label: usage.label,
    used: count.format(usage.used),
    limit: usage.limit === undefined ? "" : count.format(usage.limit)
  })
  const headingLevel = options.headingLevel ?? 3

  // The banner speaks for the fullest count, so one banner is ever shown.
  const fullest = options.usage
    .filter((usage) => billingUsageLevel(usage) !== "normal")
    .reduce<BillingUsage | undefined>(
      (best, usage) =>
        best === undefined || usage.used / (usage.limit ?? 1) > best.used / (best.limit ?? 1) ? usage : best,
      undefined
    )
  const upgradeButton = (variant: "brand" | "outline") =>
    options.onUpgrade === undefined
      ? ""
      : Button(h, { variant, onPress: options.onUpgrade() }).attr("data-billing-upgrade", variant === "brand" ? "plan" : "banner").children(
        Icon(h, { icon: ArrowUpRight }),
        labels.upgrade
      )
  const banner = fullest === undefined
    ? ""
    : billingUsageLevel(fullest) === "full"
    ? Banner(h, {
      tone: "danger",
      title: labels.atLimit(written(fullest)),
      children: labels.atLimitDetail,
      action: upgradeButton("outline")
    })
    : Banner(h, {
      tone: "warning",
      title: labels.nearLimit(written(fullest)),
      children: labels.nearLimitDetail,
      action: upgradeButton("outline")
    })

  const price = options.plan.price
  const planCard = Card(h).children(
    CardHeader(h).children(
      CardDescription(h).children(labels.currentPlan),
      CardTitle(h, { headingLevel, class: "text-base" }).children(options.plan.name)
    ),
    CardContent(h, { class: "grid gap-1" }).children(
      h.p.class("m-0 flex flex-wrap items-baseline gap-x-1.5").children(
        h.span.class("text-3xl font-semibold tracking-tight tabular-nums").attr("data-price", "").children(
          price === undefined ? labels.free : money(price)
        ),
        price?.per === "learner-month" ? h.span.class("text-muted-foreground").children(labels.perLearnerMonth) : ""
      ),
      options.plan.renews === undefined
        ? ""
        : h.p.class("m-0 text-muted-foreground").children(labels.renews({ date: longDate.format(options.plan.renews) }))
    ),
    options.onUpgrade === undefined && options.onManage === undefined
      ? ""
      : CardFooter(h, { border: true }).children(
        upgradeButton("brand"),
        options.onManage === undefined
          ? ""
          : Button(h, { variant: "outline", onPress: options.onManage() }).children(
            Icon(h, { icon: CreditCard }),
            labels.manage
          )
      )
  )

  const usageCard = Card(h).children(
    CardHeader(h).children(CardTitle(h, { headingLevel }).children(labels.usage)),
    CardContent(h, { class: "grid gap-4" }).children(
      ...options.usage.map((usage, index) => {
        const text = written(usage)
        const level = billingUsageLevel(usage)
        return usage.limit === undefined
          ? h.p.key(`usage-${index}`).class("m-0 flex items-baseline justify-between gap-3").children(
            h.span.class("text-[13px] font-medium").children(usage.label),
            h.span.class("text-muted-foreground tabular-nums").children(labels.usageNoLimit(text))
          )
          : Meter(h, {
            key: `${options.key}-usage-${index}`,
            props: {
              value: usage.used,
              max: usage.limit,
              valueText: level === "full" ? labels.usageAtLimit(text) : labels.usageOf(text)
            },
            view: (meter) =>
              MeterRoot(h, meter, { level: meterLevel[level] }).attr("data-level-of", level).children(
                MeterLabel(h, meter).children(usage.label),
                MeterValue(h, meter),
                MeterTrack(h, meter).children(MeterIndicator(h, meter))
              )
          })
      })
    )
  )

  // Tighter cells on a phone, and a date and status that may wrap, so the
  // four columns fit without scrolling, even with a long status such as
  // "Pagamento recusado" and a currency written in full, such as "R$ 100,00".
  const narrow = "max-sm:px-1.5"
  const invoicesCard = Card(h, { class: "pb-2" }).children(
    CardHeader(h).children(CardTitle(h, { headingLevel }).children(labels.invoices)),
    options.invoices.length === 0
      ? CardContent(h).children(h.p.class("m-0 text-muted-foreground").children(labels.noInvoices))
      : TableContainer(h).children(
        Table(h).children(
          TableHeader(h).children(
            TableRow(h).children(
              TableHead(h, { class: cn(narrow, "ps-5 max-sm:ps-3") }).children(labels.date),
              TableHead(h, { class: cn(narrow, "text-end") }).children(labels.amount),
              TableHead(h, { class: narrow }).children(labels.status),
              TableHead(h, { class: cn(narrow, "pe-5 text-end max-sm:pe-3") }).children(h.span.class("max-sm:sr-only").children(labels.file))
            )
          ),
          TableBody(h).children(
            ...options.invoices.map((invoice) =>
              TableRow(h).key(invoice.id).attr("data-invoice", invoice.id).children(
                TableCell(h, { class: cn(narrow, "ps-5 max-sm:ps-3 max-sm:min-w-16 max-sm:whitespace-normal") }).children(shortDate.format(invoice.date)),
                TableCell(h, { class: cn(narrow, "text-end") }).children(money(invoice)),
                TableCell(h, { class: narrow }).children(
                  Badge(h, { variant: statusVariant[invoice.status], class: "max-sm:h-auto max-sm:min-h-5 max-sm:px-1.5 max-sm:py-0.5 max-sm:whitespace-normal" }).attr("data-status", invoice.status).children(
                    // The dot is decoration; on a phone its room goes to the status's words.
                    BadgeDot(h, { class: "max-sm:hidden" }),
                    labels.statuses[invoice.status]
                  )
                ),
                TableCell(h, { class: cn(narrow, "pe-5 text-end max-sm:pe-3") }).children(
                  h.a
                    .class(
                      "inline-flex min-h-6 items-center gap-1 rounded-sm text-brand underline decoration-1 underline-offset-[0.2em] " +
                        "transition-[text-decoration-thickness] duration-(--duration-fast) motion-reduce:transition-none hover:decoration-2"
                    )
                    .attrs({
                      href: invoice.href,
                      download: "",
                      "aria-label": labels.downloadInvoice({ date: shortDate.format(invoice.date) })
                    })
                    // On a phone the word hides, so the four columns fit; the link keeps its name.
                    .children(Icon(h, { icon: Download, class: "size-3.5" }), h.span.class("max-sm:sr-only").children(labels.download))
                )
              )
            )
          )
        )
      )
  )

  return h.div.class(cn("grid w-full min-w-0 gap-4", options.class)).children(
    // Always there, so the banner coming never moves the cards under it, and
    // the banner going after an upgrade hands focus on.
    h.div.class("contents").onMount(KeepFocus()).children(banner),
    h.div.class("grid gap-4 md:grid-cols-2").children(planCard, usageCard),
    invoicesCard
  )
}
