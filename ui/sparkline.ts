import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** The words a sparkline's name is made of. English by default. */
export type SparklineLabels = {
  /** The summary when there are no values. */
  readonly noData: string
  /** The worked-out summary, from the first, last and highest values, already formatted. */
  readonly summary: (values: { readonly first: string; readonly last: string; readonly highest: string }) => string
  /** The whole name: the series' `label`, then the summary. */
  readonly name: (parts: { readonly label: string; readonly summary: string }) => string
}

/** The English words of `Sparkline`. */
export const sparklineLabels: SparklineLabels = {
  noData: "No data",
  summary: ({ first, highest, last }) => `from ${first} to ${last}, highest ${highest}`,
  name: ({ label, summary }) => `${label}: ${summary}`
}

/**
 * A tiny chart of a series, to sit beside a number: a line, or bars. It is
 * an image with a name that says what it shows in words, worked out from the
 * series ("Signups: from 12 to 30, highest 34") unless `summary` says it.
 */
export const Sparkline = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** What the series is, such as "Signups this week". The start of its name for a screen reader. */
    readonly label: string
    /** The series, oldest first. The scale always includes 0. */
    readonly values: ReadonlyArray<number>
    /** `line` (the default), ending in a dot, or `bars`. */
    readonly kind?: "line" | "bars" | undefined
    /** Replaces the worked-out summary, "from 12 to 30, highest 34", that follows `label` in its name. */
    readonly summary?: string | undefined
    /** In pixels; 96 by default. */
    readonly width?: number | undefined
    /** In pixels; 28 by default. */
    readonly height?: number | undefined
    /** Any CSS colour; `var(--chart-1)` by default. */
    readonly color?: string | undefined
    /** Its words, for another language. Any left out stay English; see `sparklineLabels`. */
    readonly labels?: Partial<SparklineLabels> | undefined
    /** The language and region the summary's numbers are written for, such as "pt-BR". The browser's own by default. */
    readonly locale?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...sparklineLabels, ...options.labels }
  const number = new Intl.NumberFormat(options.locale)
  const width = options.width ?? 96
  const height = options.height ?? 28
  const values = options.values
  const low = Math.min(0, ...values)
  // Both ends include 0, so bars of all-negative or all-positive values start from the edge they hang from.
  const high = Math.max(0, ...values, low + 1)
  const y = (value: number) => height - 2 - ((value - low) / (high - low)) * (height - 4)
  const step = values.length > 1 ? width / (values.length - 1) : 0
  const first = values[0]
  const last = values[values.length - 1]
  const summary = options.summary ??
    (first === undefined || last === undefined
      ? labels.noData
      : labels.summary({ first: number.format(first), last: number.format(last), highest: number.format(Math.max(...values)) }))
  const color = options.color ?? "var(--chart-1)"
  return h.svg
    .class(cn("inline-block shrink-0 overflow-visible", options.class))
    .attrs({ viewBox: `0 0 ${width} ${height}`, width: String(width), height: String(height), role: "img", "aria-label": labels.name({ label: options.label, summary }) })
    .children(
      options.kind === "bars"
        ? h.g.children(
          ...values.map((value, index) => {
            const barWidth = Math.max(1, width / values.length - 2)
            const top = y(Math.max(value, 0))
            return h.rect.key(String(index)).attrs({
              x: String(index * (width / values.length) + 1),
              y: String(top),
              width: String(barWidth),
              height: String(Math.max(1, y(Math.min(value, 0)) - top)),
              rx: "1",
              fill: color
            })
          })
        )
        : h.g.children(
          h.polyline.attrs({
            points: values.map((value, index) => `${index * step},${y(value)}`).join(" "),
            fill: "none",
            stroke: color,
            "stroke-width": "1.75",
            "stroke-linecap": "round",
            "stroke-linejoin": "round"
          }),
          last === undefined ? h.g : h.circle.attrs({ cx: String((values.length - 1) * step), cy: String(y(last)), r: "2.25", fill: color })
        )
    )
}
