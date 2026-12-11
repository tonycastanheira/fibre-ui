import { Mount } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Positioning } from "effect/ui/kit"
import { cn } from "#lib/cn"

/**
 * The box a popup the kit doesn't have sits in, placed against its anchor by
 * the kit's `Positioning`. Build `args` with `Positioning.trackArgs`, keep the
 * last `Placement` in your model and store each one `onPlacement` reports.
 * It is a manual popover, so it sits in the top layer, above everything. The
 * kit's own popups (popover, tooltip, select, menu…) place themselves: use
 * `PositionerPopup` inside their `positioner` part instead.
 */
export const Positioner = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** What to place against, and how, from `Positioning.trackArgs(props, defaults)`. */
    readonly args: Positioning.TrackPositionArgs
    /** Whether the popup shows. It is measured and moved only while it does. */
    readonly open: boolean
    /** The last placement reported, or `null` before the first: it sets `data-side` and `data-align`. */
    readonly placement: Positioning.Placement | null
    /** The message that stores a new placement in your model. */
    readonly onPlacement: (placement: Positioning.Placement) => Msg
    /** `"auto"` closes it on Escape and an outside press, as the browser does; `"manual"`, the default, leaves that to you. */
    readonly popover?: "manual" | "auto" | undefined
    readonly class?: string | undefined
  }
) => {
  const positioner = h.div
    .popover(options.popover ?? "manual", options.open)
    .class(cn("z-50 outline-none", options.class))
    .attrs({
      style: Positioning.positionerStyle(options.args.positionMethod),
      "data-side": options.placement?.side ?? options.args.options.side,
      "data-align": options.placement?.align ?? options.args.options.align,
      ...(options.open ? { "data-open": "" } : { "data-closed": "" })
    })
  return options.open
    ? positioner.onMount(Positioning.TrackPosition(options.args).pipe(Mount.map(options.onPlacement)))
    : positioner
}

const popupSizes = {
  sm: "gap-1 p-2 text-xs",
  default: "gap-2 p-3 text-[13px]"
} as const

/**
 * The surface every floating thing in Fibre shares: popovers, menus, list
 * boxes, cards on hover. A card-coloured box with a hairline border, the
 * theme's float shadow and medium corners. It never grows past the space
 * the positioner measured (`--available-height`), and scrolls inside
 * instead, so a long list still fits on a short screen or at 400% zoom. It
 * fades and grows from its anchor as it opens; with reduced motion, it
 * just appears.
 */
export const PositionerPopup = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** `sm` for dense content such as a tooltip-sized hint. */
    readonly size?: keyof typeof popupSizes | undefined
    readonly class?: string | undefined
  } = {}
) =>
  h.div.class(cn(
    "grid max-h-(--available-height) origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-md border bg-popover " +
      "text-popover-foreground shadow-float outline-none " +
      "transition-[opacity,scale] duration-(--duration-fast) ease-standard motion-reduce:transition-none " +
      "data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0 data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0",
    popupSizes[options.size ?? "default"],
    options.class
  ))

/**
 * The classes of an arrow: a small square turned 45°, half tucked under the
 * popup's edge on the side facing the anchor. Use it on a kit popup's own
 * `arrow` part, which places it: `parts.arrow(h.div.class(arrowClass({ side: parts.side })))`.
 */
export const arrowClass = (options: {
  /** The side the popup is on. */
  readonly side: Positioning.Side
  /** Hides the arrow, for when it can't point at the anchor's middle. */
  readonly uncentered?: boolean | undefined
  readonly class?: string | undefined
}): string =>
  cn(
    "block size-2.5 rotate-45 border bg-popover",
    options.side === "top" && "-bottom-[5px] border-t-0 border-l-0",
    options.side === "bottom" && "-top-[5px] border-r-0 border-b-0",
    options.side === "left" && "-right-[5px] border-b-0 border-l-0",
    options.side === "right" && "-left-[5px] border-t-0 border-r-0",
    // The logical sides sit on the inline edge that faces the anchor, which
    // swaps in right-to-left. Turning the square a further half turn there
    // points its two bordered edges the other way.
    options.side === "inline-start" && "-end-[5px] border-b-0 border-l-0 rtl:rotate-[225deg]",
    options.side === "inline-end" && "-start-[5px] border-t-0 border-r-0 rtl:rotate-[225deg]",
    options.uncentered === true && "invisible",
    options.class
  )

/**
 * An arrow for a popup placed by `Positioner`. Give it the `id` you passed
 * as `arrowId`, and the side the popup is on. It is decoration, so it's
 * hidden from screen readers.
 */
export const PositionerArrow = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The id `Positioning.trackArgs` was given as `arrowId`, so it can be measured. */
    readonly id: string
    /** The side the popup is on, from the placement. */
    readonly side: Positioning.Side
    /** Set when the arrow can't point at the anchor's middle, from `placement.arrowUncentered`: it's hidden. */
    readonly uncentered?: boolean | undefined
    readonly class?: string | undefined
  }
) =>
  h.div
    .id(options.id)
    .class(arrowClass(options))
    .attrs({ style: Positioning.arrowStyle(options.side), "aria-hidden": "true" })
