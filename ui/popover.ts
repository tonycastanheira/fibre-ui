import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Popover, Positioning } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { arrowClass, PositionerPopup } from "#ui/positioning"

/** What the kit's `Popover` hands its `view`: the parts these functions style. */
export type PopoverParts = Component.Headless.Parts<typeof Popover>

/** How wide the popup is: `default` is 18rem, `sm` 14rem, `auto` fits the content. */
export type PopoverSize = "default" | "sm" | "auto"

const widths: Record<PopoverSize, string> = {
  default: "w-72",
  sm: "w-56",
  auto: "w-max"
}

// The arrow sits outside the popup's scrolling box, so it can't be clipped:
// its containing block is the positioner, and the popup is a grid, so with no
// inset across the edge the arrow starts where the popup's content box does.
// Aligning it to that box's far end and pulling it out by the popup's padding
// (`--popup-px` / `--popup-py`, which the popup sets) and 5px more puts half
// of it over the edge facing the anchor.
const arrowPlacement: Record<Positioning.Side, string> = {
  top: "top-auto bottom-auto self-end -mb-[calc(var(--popup-py,0px)_+_5px)]",
  bottom: "top-auto bottom-auto self-start -mt-[calc(var(--popup-py,0px)_+_5px)]",
  left: "left-auto right-auto [justify-self:right] -mr-[calc(var(--popup-px,0px)_+_5px)]",
  right: "left-auto right-auto [justify-self:left] -ml-[calc(var(--popup-px,0px)_+_5px)]",
  "inline-start":
    "left-auto right-auto justify-self-end -me-[calc(var(--popup-px,0px)_+_5px)] rtl:border-t-0 rtl:border-r-0 rtl:border-b rtl:border-l",
  "inline-end":
    "left-auto right-auto justify-self-start -ms-[calc(var(--popup-px,0px)_+_5px)] rtl:border-b-0 rtl:border-l-0 rtl:border-t rtl:border-r"
}

/**
 * The positioner the kit places next to the trigger. It only holds the
 * popup: it has no box of its own to see.
 */
export const PopoverPositioner = <Msg>(
  h: Html.H<Msg>,
  parts: PopoverParts,
  options: { readonly class?: string | undefined } = {}
) => parts.positioner(h.div.class(cn("z-50 overflow-visible bg-transparent outline-none", options.class)))

/**
 * The popover's surface: a card with a hairline border and the float
 * shadow, which scrolls inside rather than run off a short screen. It is a
 * non-modal dialog, so give it a `PopoverTitle`. It fades and grows from
 * the trigger; opened or closed from the keyboard, it changes at once.
 */
export const PopoverPopup = <Msg>(
  h: Html.H<Msg>,
  parts: PopoverParts,
  options: {
    /** The popup's width: `default` is 18rem, `sm` 14rem and `auto` as wide as its content. */
    readonly size?: PopoverSize | undefined
    readonly class?: string | undefined
  } = {}
) =>
  parts.popup(PositionerPopup(h, {
    class: cn(
      "max-w-(--available-width) data-[instant]:transition-none",
      // The padding is set through variables so the arrow can find the edge.
      "[--popup-px:calc(var(--spacing)*3)] [--popup-py:calc(var(--spacing)*3)] px-(--popup-px) py-(--popup-py)",
      // The popup takes focus when nothing in it can: it shows the ring then.
      "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      widths[options.size ?? "default"],
      options.class
    )
  }))

/**
 * A small square that points from the popup to its trigger. Draw it first
 * in `PopoverPopup`, and give the kit's `sideOffset` room for it, such as
 * `12`. It is hidden from screen readers, and hidden from sight when it
 * can't point at the trigger's middle. It finds the popup's edge through
 * the popup's `--popup-px` and `--popup-py`, so to change the popup's
 * padding, set those (`[--popup-py:1rem]`) rather than a `p-*` class.
 */
export const PopoverArrow = <Msg>(
  h: Html.H<Msg>,
  parts: PopoverParts,
  options: { readonly class?: string | undefined } = {}
) =>
  parts.arrow(h.div.class(arrowClass({
      side: parts.side,
      class: cn(arrowPlacement[parts.side], "data-[uncentered]:invisible", options.class)
  })))

/**
 * Wraps content that changes as one popover moves between several
 * triggers: the old content fades out as the new fades in, over
 * 200ms, or at once with reduced motion.
 */
export const PopoverViewport = <Msg>(
  h: Html.H<Msg>,
  parts: PopoverParts,
  options: { readonly class?: string | undefined } = {}
) =>
  parts.viewport(h.div.class(cn(
    "relative grid gap-2 " +
      "[&>[data-current]]:transition-opacity [&>[data-current]]:duration-200 [&>[data-current][data-starting-style]]:opacity-0 " +
      "[&>[data-previous]]:transition-opacity [&>[data-previous]]:duration-200 [&>[data-previous][data-ending-style]]:opacity-0 " +
      "data-[instant]:[&>*]:transition-none motion-reduce:[&>*]:transition-none",
    options.class
  )))

/** The popover's heading, an `h2`. It names the dialog, so always draw one; hide it visually if the design has none. */
export const PopoverTitle = <Msg>(
  h: Html.H<Msg>,
  parts: PopoverParts,
  options: { readonly class?: string | undefined } = {}
) => parts.title(h.h2.class(cn("text-sm leading-tight font-semibold text-foreground", options.class)))

/** A sentence under the title, in muted text. It describes the dialog to a screen reader. */
export const PopoverDescription = <Msg>(
  h: Html.H<Msg>,
  parts: PopoverParts,
  options: { readonly class?: string | undefined } = {}
) => parts.description(h.p.class(cn("text-[13px] leading-normal text-muted-foreground", options.class)))

/** A row of buttons at the end of the popup, such as Close or Apply. */
export const PopoverFooter = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("flex flex-wrap items-center justify-end gap-2 pt-1", options.class))
