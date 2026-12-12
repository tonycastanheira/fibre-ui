import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Positioning, Tooltip } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { arrowClass, PositionerPopup } from "#ui/positioning"

/** What the kit's `Tooltip` hands its `view`: the parts these functions style. */
export type TooltipParts = Component.Headless.Parts<typeof Tooltip>

/** `default` is a small dark label; `rich` is a light card for a sentence or two. */
export type TooltipVariant = "default" | "rich"

const variants: Record<TooltipVariant, string> = {
  default:
    "grid-flow-col items-center gap-2 border-primary bg-primary [--popup-px:calc(var(--spacing)*2)] [--popup-py:calc(var(--spacing)*1)] text-xs text-primary-foreground",
  rich: "gap-1 [--popup-px:calc(var(--spacing)*3)] [--popup-py:calc(var(--spacing)*3)] text-[13px] leading-normal"
}

// See `PopoverArrow`: the arrow escapes the popup's box through the
// positioner, and lines up with the popup's edge facing the trigger. Right to
// left, `arrowClass` already turns the logical sides' arrow round, so nothing
// here swaps its borders.
const arrowPlacement: Record<Positioning.Side, string> = {
  top: "top-auto bottom-auto self-end -mb-[calc(var(--popup-py,0px)_+_5px)]",
  bottom: "top-auto bottom-auto self-start -mt-[calc(var(--popup-py,0px)_+_5px)]",
  left: "left-auto right-auto [justify-self:right] -mr-[calc(var(--popup-px,0px)_+_5px)]",
  right: "left-auto right-auto [justify-self:left] -ml-[calc(var(--popup-px,0px)_+_5px)]",
  "inline-start":
    "left-auto right-auto justify-self-end -me-[calc(var(--popup-px,0px)_+_5px)]",
  "inline-end":
    "left-auto right-auto justify-self-start -ms-[calc(var(--popup-px,0px)_+_5px)]"
}

/**
 * The positioner the kit places next to the trigger, in the top layer. It
 * clears the box the browser gives a popover, so only the popup shows.
 */
export const TooltipPositioner = <Msg>(
  h: Html.H<Msg>,
  parts: TooltipParts,
  options: { readonly class?: string | undefined } = {}
) => parts.positioner(h.div.class(cn("z-50 overflow-visible bg-transparent text-inherit outline-none", options.class)))

/**
 * The tooltip's label. It wraps at 16rem, so a long one still fits a
 * narrow screen or a zoomed page. It fades and grows in from the trigger;
 * opened by keyboard focus or by another tooltip of a group, it shows at
 * once, and it closes at once.
 */
export const TooltipPopup = <Msg>(
  h: Html.H<Msg>,
  parts: TooltipParts,
  options: {
    /** `default` is a small dark label in the primary ink. `rich` is a light card for a sentence or two. */
    readonly variant?: TooltipVariant | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const variant = options.variant ?? "default"
  return parts.popup(
    PositionerPopup(h, {
      class: cn(
        "max-w-[min(16rem,var(--available-width))] text-pretty",
        // The padding is set through variables so the arrow can find the edge.
        "px-(--popup-px) py-(--popup-py)",
        // The kit shows the tooltip as a popover with no transition states of its own.
        "starting:scale-[0.97] starting:opacity-0 data-[instant]:transition-none",
        variants[variant],
        options.class
      )
    }).attr("data-tooltip-variant", variant)
  )
}

/**
 * A small square that points from the tooltip to its trigger, in the
 * tooltip's own colours. Draw it first in `TooltipPopup`, and give the kit's
 * `sideOffset` room for it, such as `8`. It is hidden from screen readers.
 * It finds the tooltip's edge through the popup's `--popup-px` and
 * `--popup-py`, so to change the padding, set those rather than a `p-*` class.
 */
export const TooltipArrow = <Msg>(
  h: Html.H<Msg>,
  parts: TooltipParts,
  options: { readonly class?: string | undefined } = {}
) =>
  parts.arrow(h.div.class(arrowClass({
      side: parts.side,
      class: cn(
        arrowPlacement[parts.side],
        "data-[uncentered]:invisible in-data-[tooltip-variant=default]:border-primary in-data-[tooltip-variant=default]:bg-primary",
        options.class
      )
  })))

/** A keyboard shortcut after the label, such as `⌘B`, set in the mono face. */
export const TooltipShortcut = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.kbd.class(cn("font-mono text-[11px] tracking-normal", options.class))
