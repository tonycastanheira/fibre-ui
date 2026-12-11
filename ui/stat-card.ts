import type { Html } from "effect/ui/html"
import { ArrowDown, ArrowUp, Minus } from "lucide"
import { cn } from "#lib/cn"
import { Icon } from "#ui/icon"

/** Whether a change is good news. A fall in errors is `up`'s colour with a down arrow: pass `good: "down"`. */
export type StatTrend = "up" | "down" | "flat"

/** The words a stat card reads out before the change. English by default. */
export type StatCardLabels = {
  /** Read before a change that went up. */
  readonly up: string
  /** Read before a change that went down. */
  readonly down: string
  /** Read before a change that stayed flat. */
  readonly flat: string
}

/** The English words of `StatCard`. */
export const statCardLabels: StatCardLabels = { up: "Up", down: "Down", flat: "No change" }

/**
 * A number with its name, and how it changed: `StatCard(h, { label: "Revenue",
 * value: "€12,400", change: "+8%", trend: "up", period: "vs last month" })`.
 * The change has an arrow and words, so it never rests on colour alone.
 */
export const StatCard = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** What the number is, such as "Revenue". Shown above it, and names the card for a screen reader. */
    readonly label: string
    /** The number, already formatted, such as "€12,400". */
    readonly value: string
    /** How much it changed, formatted, such as "+8%". Without it, no trend line is shown. */
    readonly change?: string | undefined
    /** Which way it went: sets the arrow, the colour and the word read out. `flat` by default. */
    readonly trend?: StatTrend | undefined
    /** Which way is good; `up` by default. */
    readonly good?: "up" | "down" | undefined
    /** What the change is measured against, such as "vs last month". */
    readonly period?: string | undefined
    /** Words read out before the change, replacing "Up", "Down" and "No change". The same as `labels`, which it overrides. */
    readonly trendLabels?: Partial<Record<StatTrend, string>> | undefined
    /** Its words, for another language. Any left out stay English; see `statCardLabels`. */
    readonly labels?: Partial<StatCardLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const trend = options.trend ?? "flat"
  const words = { ...statCardLabels, ...options.labels, ...options.trendLabels }[trend]
  const tone = trend === "flat" ? "text-muted-foreground" : trend === (options.good ?? "up") ? "text-success" : "text-destructive"
  const arrow = { up: ArrowUp, down: ArrowDown, flat: Minus }[trend]
  return h.div
    .class(cn("grid gap-1 rounded-lg border bg-card p-4 text-[13px]", options.class))
    .attrs({ role: "group", "aria-label": options.label, "data-trend": trend })
    .children(
      h.div.class("text-muted-foreground").children(options.label),
      h.div.class("text-2xl font-semibold tracking-tight tabular-nums").children(options.value),
      options.change === undefined ? "" : h.div.class("flex flex-wrap items-center gap-1.5 text-xs").children(
        h.span.class(cn("inline-flex items-center gap-0.5 font-medium tabular-nums", tone)).children(
          Icon(h, { icon: arrow, class: "size-3.5" }),
          h.span.class("sr-only").children(`${words}:`),
          options.change
        ),
        options.period === undefined ? "" : h.span.class("text-muted-foreground").children(options.period)
      )
    )
}
