import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Progress } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What the kit's `Progress` gives its `view`. */
export type ProgressParts = Component.Headless.Parts<typeof Progress>

/** The track's height: `sm` is 4px, `md` 8px and `lg` 12px. */
export type ProgressSize = "sm" | "md" | "lg"

/** The fill's colour: `default` is the brand colour; `success` and `destructive` mark how the task ended. */
export type ProgressVariant = "default" | "success" | "destructive"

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
 * The bar, drawn on the kit's `root`, which makes it a `progressbar` named
 * by `ProgressLabel`. The label sits at the start and the value at the end,
 * with the track across the full width below them.
 */
export const ProgressRoot = <Msg>(
  h: Html.H<Msg>,
  progress: ProgressParts,
  options: {
    /** The track's height: `sm` (4px), `md` (8px) or `lg` (12px). `md` when left out. */
    readonly size?: ProgressSize | undefined
    /** The fill's colour. Change the label to match, so the outcome is in words too. */
    readonly variant?: ProgressVariant | undefined
    /** A BCP 47 tag, such as "pt-BR", for writing the percentage the kit would write as "40%". A `valueText` of your own is kept. The browser's way when left out. */
    readonly locale?: string | undefined
    readonly class?: string | undefined
  } = {}
) =>
  progress.root(
    h.div
      .class(cn("group/progress grid w-full grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-1.5", options.class))
      .attrs({ "data-size": options.size ?? "md", "data-variant": options.variant ?? "default" })
  ).attr("aria-valuetext", localPercent({ ...progress, locale: options.locale }) ?? progress.valueText)

/** The task's name, shown at the start. The root points `aria-labelledby` at it. */
export const ProgressLabel = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: { readonly class?: string | undefined } = {}) =>
  progress.label(h.span.class(cn("text-[13px] font-medium text-foreground", options.class)))

/**
 * The value as text, at the end. Left empty, it shows `valueText` or the
 * percentage, written for `locale`, and nothing while indeterminate. With
 * `locale`, give it no children.
 */
export const ProgressValue = <Msg>(
  h: Html.H<Msg>,
  progress: ProgressParts,
  options: {
    /** A BCP 47 tag, such as "pt-BR", for writing the percentage the kit would write as "40%". A `valueText` of your own is kept. The browser's way when left out. */
    readonly locale?: string | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const text = localPercent({ ...progress, locale: options.locale })
  const value = progress.value(h.span.class(cn("text-[13px] text-muted-foreground tabular-nums", options.class)))
  return text === undefined ? value : value.children(text)
}

/** The track, across the bar's full width. Put `ProgressIndicator` inside it. */
export const ProgressTrack = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: { readonly class?: string | undefined } = {}) =>
  progress.track(h.div.class(cn(
    "relative col-span-2 h-2 w-full overflow-hidden rounded-full bg-input " +
      "group-data-[size=lg]/progress:h-3 group-data-[size=sm]/progress:h-1 " +
      // The sliding bar's keyframes move left to right: turn the track round in a right-to-left layout.
      "data-indeterminate:rtl:-scale-x-100",
    options.class
  )))

/**
 * The fill. While the value is known it is as wide as the value's share,
 * and its width eases as it moves. While indeterminate, a bar 40% of the
 * track's width slides across it; with reduced motion it stands still at
 * the start.
 */
export const ProgressIndicator = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: { readonly class?: string | undefined } = {}) =>
  progress.indicator(h.div.class(cn(
    "h-full rounded-full bg-brand transition-[width] duration-(--duration-slow) motion-reduce:transition-none " +
      "group-data-[variant=destructive]/progress:bg-destructive group-data-[variant=success]/progress:bg-success " +
      "data-indeterminate:absolute data-indeterminate:inset-y-0 data-indeterminate:left-0 data-indeterminate:w-2/5 " +
      "data-indeterminate:animate-indeterminate motion-reduce:animate-none",
    options.class
  )))
