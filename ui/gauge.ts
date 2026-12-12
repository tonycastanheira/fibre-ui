import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** A band of the scale, such as "Good" from 0 to 200. Bands are drawn under the needle and named in words. */
export interface GaugeBand {
  readonly to: number
  readonly label: string
  readonly color: string
}

/** Every piece of text the gauge shows or says to a screen reader. */
export type GaugeLabels = {
  /** What a screen reader hears when the value is in a named band, given the written value and the band's label: "180 ms, Good". */
  readonly valueInBand: (options: { readonly value: string; readonly band: string }) => string
  /** The line under the number when the value is in a named band, given the gauge's `label` and the band's: "Response time · Good". */
  readonly labelInBand: (options: { readonly label: string; readonly band: string }) => string
}

/** The English defaults. */
export const gaugeLabels: GaugeLabels = {
  valueInBand: ({ band, value }) => `${value}, ${band}`,
  labelInBand: ({ band, label }) => `${label} · ${band}`
}

/**
 * One number on a half-circle scale, such as a response time or a score.
 * It is a `meter`, so a screen reader hears the value, the range and, with
 * `bands`, which band it is in ("180 ms, Good").
 */
export const Gauge = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** What it measures, such as "Response time". Shown under the number, and its name for a screen reader. */
    readonly label: string
    /** The number to show. The needle stops at either end of the scale. */
    readonly value: number
    /** The start of the scale; 0 by default. */
    readonly min?: number | undefined
    /** The end of the scale. */
    readonly max: number
    /** Writes the value, such as with its unit: `(v) => v + " ms"`. The value as a number in the `locale` by default. */
    readonly format?: ((value: number) => string) | undefined
    /** Replaces the gauge's own words, such as for another language. English by default. */
    readonly labels?: Partial<GaugeLabels> | undefined
    /** The language the value is written in, as a BCP 47 tag such as "pt-BR". The browser's when left out. */
    readonly locale?: string | undefined
    /** Coloured bands, in order, each ending at `to`. The value's band is shown and read out by name. Without them, the arc fills up to the value. */
    readonly bands?: ReadonlyArray<GaugeBand> | undefined
    readonly class?: string | undefined
  }
) => {
  const numbers = new Intl.NumberFormat(options.locale)
  const format = options.format ?? ((value: number) => numbers.format(value))
  const labels = { ...gaugeLabels, ...options.labels }
  const min = options.min ?? 0
  const span = options.max - min
  // With no range to share out, anything at or past `min` fills the arc.
  const share = (value: number) => span > 0 ? Math.min(1, Math.max(0, (value - min) / span)) : value >= min ? 1 : 0
  const band = options.bands?.find((each) => options.value <= each.to) ?? options.bands?.[options.bands.length - 1]
  const width = 200
  const radius = 80
  const cx = 100
  const cy = 95
  const point = (s: number, r: number) => ({ x: cx - r * Math.cos(Math.PI * s), y: cy - r * Math.sin(Math.PI * s) })
  const arc = (from: number, to: number) => {
    const a = point(from, radius)
    const b = point(to, radius)
    return `M${a.x} ${a.y}A${radius} ${radius} 0 0 1 ${b.x} ${b.y}`
  }
  const bands = options.bands ?? [{ to: options.max, label: "", color: "var(--chart-1)" }]
  const segments = bands.map((each, index) => ({
    from: index === 0 ? 0 : share(bands[index - 1]!.to),
    to: share(each.to),
    color: each.color
  }))
  const needle = point(share(options.value), radius - 18)
  const text = band === undefined || band.label === "" ? format(options.value) : labels.valueInBand({ value: format(options.value), band: band.label })
  return h.div
    .class(cn("inline-grid justify-items-center gap-1 text-[13px]", options.class))
    .attrs({
      role: "meter",
      "aria-label": options.label,
      "aria-valuemin": String(min),
      "aria-valuemax": String(options.max),
      "aria-valuenow": String(options.value),
      "aria-valuetext": text
    })
    .children(
      h.svg.class("w-48").attrs({ viewBox: `0 0 ${width} 110`, "aria-hidden": "true" }).children(
        h.path.attrs({ d: arc(0, 1), fill: "none", stroke: "var(--muted)", "stroke-width": "14" }),
        ...segments.map((segment) =>
          h.path.attrs({ d: arc(segment.from, segment.to), fill: "none", stroke: segment.color, "stroke-width": "14", "stroke-opacity": options.bands === undefined ? "1" : "0.85" })
        ),
        ...(options.bands === undefined ? [h.path.attrs({ d: arc(share(options.value), 1), fill: "none", stroke: "var(--muted)", "stroke-width": "14" })] : []),
        h.line.attrs({ x1: String(cx), y1: String(cy), x2: String(needle.x), y2: String(needle.y), stroke: "var(--foreground)", "stroke-width": "3", "stroke-linecap": "round" }),
        h.circle.attrs({ cx: String(cx), cy: String(cy), r: "5", fill: "var(--foreground)" })
      ),
      h.div.class("text-xl font-semibold tabular-nums").attr("aria-hidden", "true").children(format(options.value)),
      h.div.class("text-muted-foreground").attr("aria-hidden", "true").children(
        band === undefined || band.label === "" ? options.label : labels.labelInBand({ label: options.label, band: band.label })
      )
    )
}
