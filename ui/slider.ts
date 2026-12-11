import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Slider } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What the kit's `Slider` gives its `view`: the parts and the resolved state. */
export type SliderParts = Component.Headless.Parts<typeof Slider>

/**
 * The slider, drawn on the kit's `root`, which makes it a `group`. It fills
 * its container's width and is at least 160px wide. For a range, name it
 * with `aria-labelledby`.
 */
export const SliderRoot = <Msg>(h: Html.H<Msg>, slider: SliderParts, options: { readonly class?: string | undefined } = {}) =>
  slider.root(h.div.class(cn(
    "grid w-full min-w-40 gap-2 data-[orientation=vertical]:w-auto data-[orientation=vertical]:min-w-0 data-[orientation=vertical]:justify-items-center",
    options.class
  )))

/** A row above the control for the label at the start and the value at the end. */
export const SliderHeader = <Msg>(h: Html.H<Msg>, slider: SliderParts, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("flex items-baseline justify-between gap-3", slider.disabled && "opacity-50", options.class))

/** A `<label>` for a thumb: point its `for` at the thumb input's `id`. */
export const SliderLabel = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.label.class(cn("text-[13px] font-medium text-foreground", options.class))

/**
 * The value as text, drawn on the kit's `value`, an `<output>` a screen
 * reader doesn't read as it changes (the thumb's input already says it).
 */
export const SliderValue = <Msg>(h: Html.H<Msg>, slider: SliderParts, options: { readonly class?: string | undefined } = {}) =>
  slider.value(h.output.class(cn("text-[13px] text-muted-foreground tabular-nums", options.class)))

/**
 * The area that takes presses: 24px tall, so a press just off the track
 * still lands. A press anywhere on it moves the nearest thumb there, and it
 * doesn't scroll the page while dragging. Vertical, it is 180px tall.
 */
export const SliderControl = <Msg>(h: Html.H<Msg>, slider: SliderParts, options: { readonly class?: string | undefined } = {}) =>
  slider.control(h.div.class(cn(
    "relative flex touch-none items-center select-none data-disabled:opacity-50 " +
      "data-[orientation=horizontal]:h-6 data-[orientation=horizontal]:w-full " +
      "data-[orientation=vertical]:h-45 data-[orientation=vertical]:w-6 data-[orientation=vertical]:flex-col",
    options.class
  )))

/** The rail the thumbs run along, inside `SliderControl`. */
export const SliderTrack = <Msg>(h: Html.H<Msg>, slider: SliderParts, options: { readonly class?: string | undefined } = {}) =>
  slider.track(h.div.class(cn(
    "relative grow rounded-full bg-input data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:w-full " +
      "data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5",
    options.class
  )))

/** The filled part of the track, in the brand colour, up to the thumb or between two thumbs. */
export const SliderIndicator = <Msg>(h: Html.H<Msg>, slider: SliderParts, options: { readonly class?: string | undefined } = {}) =>
  slider.indicator(h.div.class(cn(
    "absolute rounded-full bg-brand " +
      // The kit counts both from the left (or the bottom), in either direction.
      "data-[orientation=horizontal]:inset-y-0 data-[orientation=horizontal]:left-(--slider-indicator-start) data-[orientation=horizontal]:w-(--slider-indicator-size) " +
      "data-[orientation=vertical]:inset-x-0 data-[orientation=vertical]:bottom-(--slider-indicator-start) data-[orientation=vertical]:h-(--slider-indicator-size)",
    options.class
  )))

/**
 * One thumb: a 16px circle with a brand border, inside `SliderTrack`. Its
 * press area reaches 24px. It holds the visually hidden native range input
 * you pass, which takes focus and keys and is what a screen reader reads, so
 * name the input. A focused thumb shows the 2px focus outline.
 */
export const SliderThumb = <Msg, I extends View.PartTarget<"input">>(
  h: Html.H<Msg>,
  slider: SliderParts,
  options: {
    /** The `<input>` the thumb draws its range input on, such as `h.input.attrs({ id, name })` or `field.control(h.input)`. Name it here. */
    readonly input: I
    /** Which value of an array `value` the thumb shows, from 0. Required for a range. */
    readonly index?: number | undefined
    readonly class?: string | undefined
  }
) =>
  slider.thumb({
    element: h.div.class(cn(
      "absolute size-4 rounded-full border-2 border-brand bg-background shadow-sm after:absolute after:-inset-1.5 after:rounded-full " +
        "transition-shadow motion-reduce:transition-none hover:ring-4 hover:ring-brand/20 data-dragging:ring-4 data-dragging:ring-brand/20 " +
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring " +
        "data-[orientation=horizontal]:top-1/2 data-[orientation=horizontal]:left-(--slider-thumb-position) " +
        "data-[orientation=horizontal]:-translate-x-1/2 data-[orientation=horizontal]:-translate-y-1/2 " +
        "data-[orientation=vertical]:bottom-(--slider-thumb-position) data-[orientation=vertical]:left-1/2 " +
        "data-[orientation=vertical]:-translate-x-1/2 data-[orientation=vertical]:translate-y-1/2 data-disabled:shadow-none",
      options.class
    )),
    input: options.input,
    index: options.index
  })
