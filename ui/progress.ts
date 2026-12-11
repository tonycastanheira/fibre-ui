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
    readonly class?: string | undefined
  } = {}
) =>
  progress.root(
    h.div
      .class(cn("group/progress grid w-full grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-1.5", options.class))
      .attrs({ "data-size": options.size ?? "md", "data-variant": options.variant ?? "default" })
  )

/** The task's name, shown at the start. The root points `aria-labelledby` at it. */
export const ProgressLabel = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: { readonly class?: string | undefined } = {}) =>
  progress.label(h.span.class(cn("text-[13px] font-medium text-foreground", options.class)))

/** The value as text, at the end. Left empty, it shows `valueText` or the percentage, and nothing while indeterminate. */
export const ProgressValue = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: { readonly class?: string | undefined } = {}) =>
  progress.value(h.span.class(cn("text-[13px] text-muted-foreground tabular-nums", options.class)))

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
