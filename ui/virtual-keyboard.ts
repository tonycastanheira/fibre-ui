import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"
import { VirtualKeyboard } from "effect/ui/kit"
import { cn } from "#lib/cn"

// The kit's mount writes `--keyboard-inset` on the element; `onBand` hears it too.
const track = <Msg>(onBand: ((band: VirtualKeyboard.Band | null) => Msg) | undefined) =>
  VirtualKeyboard.TrackKeyboard({}).pipe(Mount.map((band): Msg | Component.Noop => onBand === undefined ? Component.noop : onBand(band)))

/**
 * A bar fixed to the bottom of the screen that rises above a phone's
 * on-screen keyboard, such as a message composer or a Save strip. It spans
 * the screen's width, pads its bottom by the safe area, and draws a hairline
 * along its top. It is `position: fixed`, so pad the bottom of the page by
 * its height.
 */
export const KeyboardBar = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The message to send with the visible band whenever the keyboard opens, moves or closes (`null`). Leave it out if only the layout needs to follow. */
    readonly onBand?: ((band: VirtualKeyboard.Band | null) => Msg) | undefined
    readonly class?: string | undefined
  } = {}
) =>
  h.div
    .class(cn(
      "fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t bg-background px-3 pt-2 " +
        "pb-[max(env(safe-area-inset-bottom),0.5rem)] translate-y-[calc(var(--keyboard-inset,0px)*-1)] " +
        "transition-transform motion-reduce:transition-none",
      options.class
    ))
    .onMount(track(options.onBand))

/**
 * A box whose bottom padding grows by what the on-screen keyboard covers,
 * so its last field can scroll clear of it. Use it around a full-height page
 * or panel.
 */
export const KeyboardInset = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The message to send with the visible band whenever the keyboard opens, moves or closes (`null`). Leave it out if only the layout needs to follow. */
    readonly onBand?: ((band: VirtualKeyboard.Band | null) => Msg) | undefined
    readonly class?: string | undefined
  } = {}
) =>
  h.div
    .class(cn("pb-[var(--keyboard-inset,0px)] transition-[padding] motion-reduce:transition-none", options.class))
    .onMount(track(options.onBand))
