import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"
import { chartColors, ChartFigure, type ChartLabels, chartLabels, chartText } from "#ui/chart"

/** One part of the whole: its name and its amount. */
export interface Slice {
  readonly label: string
  readonly value: number
}

/** Every piece of text the chart shows or says to a screen reader. Pass any of them as `labels` to translate it. */
export type DonutChartLabels = ChartLabels & {
  /** The word under the total in the hole. */
  readonly total: string
  /** Names the part that groups the smallest slices when there are more than five. */
  readonly other: string
  /** The table's header over each part's amount. */
  readonly value: string
  /** The table's header over each part's share of the whole. */
  readonly share: string
}

/** The English defaults. */
export const donutChartLabels: DonutChartLabels = {
  ...chartLabels,
  total: "Total",
  other: "Other",
  value: "Value",
  share: "Share"
}

/**
 * Parts of a whole as a ring (or a pie, with `hole: 0`), the total in the
 * middle. The legend beside it gives each part's number and share in words,
 * so nobody has to match colours to read it. Up to five slices take the
 * theme's chart colours; more are grouped as "Other".
 */
export const DonutChart = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Shown above the chart, and the first part of its name for a screen reader. */
    readonly title: string
    /** One sentence on what the chart shows, such as the largest part. Shown under the title and read out after it. */
    readonly summary: string
    /** The parts, in any order: they're drawn largest first. Zero and negative values are left out. */
    readonly slices: ReadonlyArray<Slice>
    /** Writes a number for the total, the legend and the table. `Intl.NumberFormat` for `locale` by default. */
    readonly format?: ((value: number) => string) | undefined
    /** The word under the total in the hole. "Total" by default; not shown on a pie. Wins over `labels.total`. */
    readonly totalLabel?: string | undefined
    /** Names the part that groups the smallest slices when there are more than five. "Other" by default. Wins over `labels.other`. */
    readonly otherLabel?: string | undefined
    /** The hole's share of the radius, 0 for a pie. 0.6 by default. */
    readonly hole?: number | undefined
    /** The words that open the table. "Show data" by default. Wins over `labels.showData`. */
    readonly dataLabel?: string | undefined
    /** Your own wording for the chart's text, such as a translation. See `DonutChartLabels`. */
    readonly labels?: Partial<DonutChartLabels> | undefined
    /** A BCP 47 tag such as "pt-BR", for writing numbers and shares. The browser's when left out. */
    readonly locale?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...donutChartLabels, ...options.labels }
  const numbers = new Intl.NumberFormat(options.locale)
  const percents = new Intl.NumberFormat(options.locale, { style: "percent", maximumFractionDigits: 0 })
  const format = options.format ?? ((value: number) => numbers.format(value))
  const sorted = [...options.slices].filter((slice) => slice.value > 0).sort((a, b) => b.value - a.value)
  const slices = sorted.length <= chartColors.length
    ? sorted
    : [
      ...sorted.slice(0, chartColors.length - 1),
      { label: options.otherLabel ?? labels.other, value: sorted.slice(chartColors.length - 1).reduce((sum, slice) => sum + slice.value, 0) }
    ]
  const total = slices.reduce((sum, slice) => sum + slice.value, 0)
  const share = (value: number) => (total === 0 ? 0 : value / total)
  // Rounded to a whole percent first, as before, so 12.5% reads 13% in every locale.
  const percent = (value: number) => percents.format(Math.round(share(value) * 100) / 100)
  const size = 200
  const radius = 90
  const inner = radius * (options.hole ?? 0.6)
  const point = (angle: number, r: number) => `${size / 2 + r * Math.sin(angle)} ${size / 2 - r * Math.cos(angle)}`
  const arcs = slices.reduce<{ readonly start: number; readonly paths: ReadonlyArray<ReturnType<typeof h.path.attrs>> }>(
    (acc, slice, index) => {
      const sweep = Math.min(share(slice.value) * Math.PI * 2, Math.PI * 2 - 0.0001)
      const end = acc.start + sweep
      const large = sweep > Math.PI ? 1 : 0
      const d = inner > 0
        ? `M${point(acc.start, radius)}A${radius} ${radius} 0 ${large} 1 ${point(end, radius)}L${point(end, inner)}A${inner} ${inner} 0 ${large} 0 ${point(acc.start, inner)}Z`
        : `M${size / 2} ${size / 2}L${point(acc.start, radius)}A${radius} ${radius} 0 ${large} 1 ${point(end, radius)}Z`
      return {
        start: end,
        paths: [...acc.paths, h.path.attrs({ d, fill: chartColors[index]!, stroke: "var(--card)", "stroke-width": "2" })]
      }
    },
    { start: 0, paths: [] }
  ).paths
  return ChartFigure(h, {
    title: options.title,
    summary: options.summary,
    kind: inner > 0 ? "donut" : "pie",
    viewBox: `0 0 ${size} ${size}`,
    drawing: [
      ...arcs,
      ...(inner > 0
        ? [
          h.svgText.attrs({ x: String(size / 2), y: String(size / 2 + 2), "text-anchor": "middle", fill: "var(--foreground)", "font-weight": "600" })
            .style({ fontSize: chartText(24) })
            .children(format(total)),
          h.svgText.attrs({ x: String(size / 2), y: String(size / 2 + 20), "text-anchor": "middle", fill: "var(--muted-foreground)", "font-size": "11" })
            .children(options.totalLabel ?? labels.total)
        ]
        : [])
    ],
    table: { columns: ["", labels.value, labels.share], rows: slices.map((slice) => ({ label: slice.label, cells: [format(slice.value), percent(slice.value)] })) },
    below: h.ul.class("m-0 grid list-none gap-1.5 p-0 text-xs").attr("aria-hidden", "true").children(
      ...slices.map((slice, index) =>
        h.li.class("flex items-center gap-2").children(
          h.span.class("size-2.5 shrink-0 rounded-sm").style({ background: chartColors[index]! }),
          h.span.class("flex-1").children(slice.label),
          h.span.class("tabular-nums").children(format(slice.value)),
          h.span.class("w-10 text-end text-muted-foreground tabular-nums").children(percent(slice.value))
        )
      )
    ),
    dataLabel: options.dataLabel,
    labels,
    class: cn("[&>svg]:mx-auto [&>svg]:max-w-56", options.class)
  })
}
