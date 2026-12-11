import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Positioning, PreviewCard } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { arrowClass, PositionerPopup } from "#ui/positioning"

/** What the kit's `PreviewCard` hands its `view`: the parts these functions style. */
export type PreviewCardParts = Component.Headless.Parts<typeof PreviewCard>

/** How wide the card is: `default` is 288px, `sm` 208px. */
export type PreviewCardSize = "default" | "sm"

const widths: Record<PreviewCardSize, string> = {
  default: "w-72",
  sm: "w-52"
}

// See `PopoverArrow`: the arrow escapes the popup's box through the
// positioner, and lines up with the popup's edge facing the link.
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
 * The link the card previews, a plain `a` in the brand colour with an
 * underline, so it never relies on colour alone. The underline darkens
 * while the card is open. Following it works whether the card opens or not.
 */
export const PreviewCardLink = <Msg>(
  h: Html.H<Msg>,
  parts: PreviewCardParts,
  options: {
    /** Where the link goes. The card previews a real link, which still works when the card never opens. */
    readonly href: string
    /** The link's `id`. Give one to each link when a card serves several, and pass the open one as the card's `triggerId`. */
    readonly id?: string | undefined
    /** How long the pointer rests on the link, or keyboard focus stays on it, before the card opens, in milliseconds. 600 when left out. */
    readonly delay?: number | undefined
    /** How long after the pointer leaves the link and the card it closes, in milliseconds. 300 when left out. */
    readonly closeDelay?: number | undefined
    readonly class?: string | undefined
  }
) => {
  const link = h.a
    .class(cn(
      "rounded-xs font-medium text-brand underline decoration-brand/40 decoration-1 underline-offset-[0.2em] " +
        "transition-colors motion-reduce:transition-none hover:decoration-brand data-[popup-open]:decoration-brand",
      options.class
    ))
    .attr("href", options.href)
  return parts.trigger({
    element: options.id === undefined ? link : link.attr("id", options.id),
    delay: options.delay,
    closeDelay: options.closeDelay
  })
}

/** The positioner the kit places next to the link. It only holds the card. */
export const PreviewCardPositioner = <Msg>(
  h: Html.H<Msg>,
  parts: PreviewCardParts,
  options: { readonly class?: string | undefined } = {}
) => parts.positioner(h.div.class(cn("z-50 overflow-visible bg-transparent outline-none", options.class)))

/**
 * The card: Fibre's floating surface, with muted text and a strong heading.
 * It fades and grows from the link; opened by keyboard focus or closed with
 * Escape, it changes at once.
 */
export const PreviewCardPopup = <Msg>(
  h: Html.H<Msg>,
  parts: PreviewCardParts,
  options: {
    /** The card's width: `default` is 288px, `sm` 208px. */
    readonly size?: PreviewCardSize | undefined
    readonly class?: string | undefined
  } = {}
) =>
  parts.popup(PositionerPopup(h, {
    class: cn(
      // The padding is set through variables so the arrow can find the edge.
      "[--popup-px:calc(var(--spacing)*3)] [--popup-py:calc(var(--spacing)*3)] px-(--popup-px) py-(--popup-py) " +
        "max-w-(--available-width) leading-normal text-muted-foreground data-[instant]:transition-none " +
        "[&_h2,&_h3,&_h4,&_strong]:text-foreground",
      // Focus goes back to the link as the card closes, but a script can focus the card itself.
      "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      widths[options.size ?? "default"],
      options.class
    )
  }))

/**
 * A small square that points from the card to the link. Draw it first in
 * `PreviewCardPopup`, and give the kit's `sideOffset` room for it, such as
 * `10`. It is hidden from screen readers. It finds the card's edge through
 * the card's `--popup-px` and `--popup-py`, so to change the card's padding,
 * set those (`[--popup-py:1rem]`) rather than a `p-*` class.
 */
export const PreviewCardArrow = <Msg>(
  h: Html.H<Msg>,
  parts: PreviewCardParts,
  options: { readonly class?: string | undefined } = {}
) =>
  parts.arrow(h.div.class(arrowClass({
      side: parts.side,
      class: cn(arrowPlacement[parts.side], "data-[uncentered]:invisible", options.class)
  })))

/**
 * Wraps content that changes as one card moves between several links: the
 * old content fades out as the new fades in, over 200ms, or at once with
 * reduced motion.
 */
export const PreviewCardViewport = <Msg>(
  h: Html.H<Msg>,
  parts: PreviewCardParts,
  options: { readonly class?: string | undefined } = {}
) =>
  parts.viewport(h.div.class(cn(
    "relative grid gap-2 " +
      "[&>[data-current]]:transition-opacity [&>[data-current]]:duration-200 [&>[data-current][data-starting-style]]:opacity-0 " +
      "[&>[data-previous]]:transition-opacity [&>[data-previous]]:duration-200 [&>[data-previous][data-ending-style]]:opacity-0 " +
      "data-[instant]:[&>*]:transition-none motion-reduce:[&>*]:transition-none",
    options.class
  )))

/** A footnote line, such as a package name or a date, in small mono type. */
export const PreviewCardMeta = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.p.class(cn("font-mono text-[11px] text-muted-foreground", options.class))
