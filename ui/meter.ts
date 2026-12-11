import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Meter } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What the kit's `Meter` gives its `view`. */
export type MeterParts = Component.Headless.Parts<typeof Meter>

/** The track's height: `sm` is 4px, `md` 8px and `lg` 12px. */
export type MeterSize = "sm" | "md" | "lg"

/** The fill's colour: `low` is the success colour, `medium` warning and `high` destructive. */
export type MeterLevel = "low" | "medium" | "high"

const ringStroke = {
  low: "stroke-success",
  medium: "stroke-warning",
  high: "stroke-destructive",
  none: "stroke-brand"
} as const

// The kit writes the percentage as "40%" whatever the language. With a
// `locale`, the text the kit would have written is written for it instead;
// a `valueText` of the caller's own is kept.
const localPercent = (options: {
  readonly percentage: number | null
  readonly valueText: string | undefined
  readonly locale: string | undefined
}) =>
  options.locale === undefined || options.percentage === null || options.valueText !== `${Math.round(options.percentage)}%`
    ? undefined
    : new Intl.NumberFormat(options.locale, { style: "percent", maximumFractionDigits: 0 }).format(options.percentage / 100)

/**
 * The meter, drawn on the kit's `root`, which makes it a `meter` named by
 * `MeterLabel`. The label sits at the start and the value at the end, with
 * the track across the full width below them.
 */
export const MeterRoot = <Msg>(
  h: Html.H<Msg>,
  meter: MeterParts,
  options: {
    /** The track's height: `sm` (4px), `md` (8px) or `lg` (12px). `md` when left out. */
    readonly size?: MeterSize | undefined
    /** The fill's colour, worked out from the value in your view. The brand colour when left out. The colour isn't announced: say it in words too if it matters. */
    readonly level?: MeterLevel | undefined
    /** A BCP 47 tag, such as "pt-BR", for writing the percentage the kit would write as "40%". A `valueText` of your own is kept. The browser's way when left out. */
    readonly locale?: string | undefined
    readonly class?: string | undefined
  } = {}
) =>
  meter.root(
    h.div
      .class(cn("group/meter grid w-full grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-1.5", options.class))
      .attrs({ "data-size": options.size ?? "md", "data-level": options.level ?? "none" })
  ).attr("aria-valuetext", localPercent({ ...meter, locale: options.locale }) ?? meter.valueText)

/** The meter's name, shown at the start. The root points `aria-labelledby` at it. */
export const MeterLabel = <Msg>(h: Html.H<Msg>, meter: MeterParts, options: { readonly class?: string | undefined } = {}) =>
  meter.label(h.span.class(cn("text-[13px] font-medium text-foreground", options.class)))

/**
 * The value as text, at the end. Left empty, it shows `valueText` or the
 * percentage, written for `locale`. With `locale`, give it no children.
 */
export const MeterValue = <Msg>(
  h: Html.H<Msg>,
  meter: MeterParts,
  options: {
    /** A BCP 47 tag, such as "pt-BR", for writing the percentage the kit would write as "40%". A `valueText` of your own is kept. The browser's way when left out. */
    readonly locale?: string | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const text = localPercent({ ...meter, locale: options.locale })
  const value = meter.value(h.span.class(cn("text-[13px] text-muted-foreground tabular-nums", options.class)))
  return text === undefined ? value : value.children(text)
}

/** The track, across the meter's full width. Put `MeterIndicator` inside it. */
export const MeterTrack = <Msg>(h: Html.H<Msg>, meter: MeterParts, options: { readonly class?: string | undefined } = {}) =>
  meter.track(h.div.class(cn(
    "col-span-2 h-2 w-full overflow-hidden rounded-full bg-input group-data-[size=lg]/meter:h-3 group-data-[size=sm]/meter:h-1",
    options.class
  )))

/** The fill, as wide as the value's share of the range. Its width eases when the value changes. */
export const MeterIndicator = <Msg>(h: Html.H<Msg>, meter: MeterParts, options: { readonly class?: string | undefined } = {}) =>
  meter.indicator(h.div.class(cn(
    "h-full rounded-full bg-brand transition-[width] duration-(--duration-slow) motion-reduce:transition-none " +
      "group-data-[level=high]/meter:bg-destructive group-data-[level=low]/meter:bg-success group-data-[level=medium]/meter:bg-warning",
    options.class
  )))

/**
 * The meter as a 112px ring, drawn on the kit's `root` in place of
 * `MeterRoot`, the track and the indicator. Put `MeterValue` and
 * `MeterLabel` inside it; they stack in the middle.
 */
export const MeterRing = <Msg>(
  h: Html.H<Msg>,
  meter: MeterParts,
  options: {
    /** The ring's colour, as on `MeterRoot`. The brand colour when left out. */
    readonly level?: MeterLevel | undefined
    /** A BCP 47 tag, such as "pt-BR", for writing the percentage the kit would write as "40%". A `valueText` of your own is kept. The browser's way when left out. */
    readonly locale?: string | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const radius = 44
  const length = 2 * Math.PI * radius
  return meter.root(h.div.class(cn("relative inline-grid size-28 shrink-0 place-content-center justify-items-center gap-0.5 text-center", options.class)))
    .attr("aria-valuetext", localPercent({ ...meter, locale: options.locale }) ?? meter.valueText)
    .children(
      h.svg.class("absolute inset-0 size-full -rotate-90").attrs({ viewBox: "0 0 100 100", fill: "none", "aria-hidden": "true" }).children(
        h.circle.class("stroke-input").attrs({ cx: "50", cy: "50", r: String(radius), "stroke-width": "8" }),
        h.circle.class(ringStroke[options.level ?? "none"]).attrs({
          cx: "50",
          cy: "50",
          r: String(radius),
          "stroke-width": "8",
          "stroke-linecap": "round",
          "stroke-dasharray": String(length),
          "stroke-dashoffset": String(length * (1 - meter.percentage / 100))
        })
      )
    )
}
