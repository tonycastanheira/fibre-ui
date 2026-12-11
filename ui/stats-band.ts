import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** One headline number and what it counts. */
export interface Stat {
  readonly value: string
  readonly label: string
}

/**
 * Headline numbers in a row, such as "10k teams · 99.99% uptime": a
 * description list, so each number is read with what it counts, number
 * first on screen and label first to a screen reader.
 */
export const StatsBand = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The numbers, in order. Each `label` must be unique: it keys the item. Two to four read best. */
    readonly stats: ReadonlyArray<Stat>
    readonly class?: string | undefined
  }
) =>
  h.dl.class(cn("m-0 grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border lg:grid-flow-col lg:grid-cols-none lg:auto-cols-fr", options.class)).children(
    ...options.stats.map((stat) =>
      h.div.key(stat.label).class("flex flex-col-reverse gap-1 bg-card px-6 py-6 text-center last:odd:col-span-2 lg:last:odd:col-span-1").children(
        h.dt.class("text-[13px] text-muted-foreground").children(stat.label),
        h.dd.class("m-0 text-3xl font-semibold tracking-tight tabular-nums").children(stat.value)
      )
    )
  )
