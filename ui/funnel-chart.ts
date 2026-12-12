import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** One step of a funnel: its name and how many reached it. */
export interface FunnelStep {
  readonly label: string
  readonly value: number
}

/** Every piece of text the funnel chart shows or says to a screen reader. */
export type FunnelChartLabels = {
  /** The conversion from the step before, given the percentage already written for the `locale`, such as "40%". */
  readonly fromPrevious: (options: { readonly percent: string }) => string
}

/** The English defaults. */
export const funnelChartLabels: FunnelChartLabels = {
  fromPrevious: ({ percent }) => `${percent} of the step before`
}

/**
 * How many make it through each step, such as visit, sign-up, purchase:
 * a bar per step, as wide as its share of the first, with the number and
 * the conversion from the step before written beside it. It is a list, so
 * a screen reader reads the steps in order with their numbers; no table
 * needed.
 */
export const FunnelChart = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Shown above the steps, as the figure's caption. */
    readonly title: string
    /** One sentence on what the funnel shows, such as where most drop off. Shown under the title. */
    readonly summary?: string | undefined
    /** The steps, in order. Each bar's width is its share of the first step, between 1% and 100% of the track. Labels need not be unique. */
    readonly steps: ReadonlyArray<FunnelStep>
    /** Writes each step's number. A number in the `locale` by default. */
    readonly format?: ((value: number) => string) | undefined
    /** Words for the conversion from the step before, given the percentage. "40% of the step before" by default. `labels.fromPrevious` does the same. */
    readonly fromPreviousLabel?: ((percent: string) => string) | undefined
    /** Replaces the chart's own words, such as for another language. English by default. */
    readonly labels?: Partial<FunnelChartLabels> | undefined
    /** The language numbers and percentages are written in, as a BCP 47 tag such as "pt-BR". The browser's when left out. */
    readonly locale?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const numbers = new Intl.NumberFormat(options.locale)
  const percents = new Intl.NumberFormat(options.locale, { style: "percent", maximumFractionDigits: 0 })
  const format = options.format ?? ((value: number) => numbers.format(value))
  const first = options.steps[0]?.value ?? 0
  const labels = { ...funnelChartLabels, ...options.labels }
  const fromPrevious = options.fromPreviousLabel ?? ((percent: string) => labels.fromPrevious({ percent }))
  return h.figure.class(cn("m-0 grid gap-3 rounded-lg border bg-card p-4 text-[13px]", options.class)).attr("data-chart", "funnel").children(
    h.figcaption.class("grid gap-0.5").children(
      h.div.class("font-semibold").children(options.title),
      options.summary === undefined ? "" : h.div.class("text-muted-foreground").children(options.summary)
    ),
    h.ol.attr("role", "list").class("m-0 grid list-none gap-2 p-0").children(
      ...options.steps.map((step, index) => {
        const previous = options.steps[index - 1]?.value
        // Between 0 and 1 whatever the data: a step larger than the first fills the track, and a
        // negative, infinite or missing number draws the shortest bar rather than an invalid width.
        const share = first > 0 && Number.isFinite(step.value / first) ? Math.min(1, Math.max(0, step.value / first)) : 0
        const conversion = previous === undefined || previous === 0 ? undefined : percents.format(step.value / previous)
        // Keyed by place, not by label: two steps may share a name.
        return h.li.key(String(index)).class("grid gap-1").children(
          h.div.class("flex flex-wrap items-baseline justify-between gap-x-3").children(
            h.span.class("font-medium").children(step.label),
            h.span.class("tabular-nums").children(
              h.strong.class("font-semibold").children(format(step.value)),
              conversion === undefined ? "" : h.span.class("ms-2 text-muted-foreground").children(fromPrevious(conversion))
            )
          ),
          h.div.class("h-6 rounded-sm bg-muted").attr("aria-hidden", "true").children(
            h.div.class("h-full rounded-sm").style({ width: `${Math.max(1, share * 100)}%`, background: `var(--chart-${(index % 5) + 1})` })
          )
        )
      })
    )
  )
}
