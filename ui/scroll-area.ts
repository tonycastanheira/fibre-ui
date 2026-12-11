import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { ScrollArea, ScrollAreaOrientation } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What the kit's `ScrollArea` passes to its `view`. */
export type ScrollAreaParts = Component.Headless.Parts<typeof ScrollArea>

/**
 * Which edges of the viewport fade out while there's more content beyond
 * them: `none`, `y` (top and bottom), `x` (start and end) or `both`.
 */
export type ScrollAreaFade = "none" | "x" | "y" | "both"

/**
 * When a scrollbar shows: `hover` while the pointer is over the area or it
 * scrolls, `always` all the time.
 */
export type ScrollAreaScrollbarVisibility = "hover" | "always"

/**
 * The box that sets the scroll area's size. Give it a height or a width with
 * `class`, or nothing overflows. It clips to its own corners.
 */
export const ScrollAreaRoot = <Msg>(
  h: Html.H<Msg>,
  scrollArea: ScrollAreaParts,
  options: { readonly class?: string | undefined } = {}
) => scrollArea.root(h.div.class(cn("relative overflow-hidden", options.class)))

// Each faded edge is as deep as the content hidden beyond it, up to 24px, so
// an edge with nothing past it stays sharp. Written out in full so Tailwind
// finds every class.
const fades: Record<ScrollAreaFade, string> = {
  none: "",
  y: "[mask-image:linear-gradient(to_bottom,transparent,black_min(var(--scroll-area-overflow-y-start,0px),24px),black_calc(100%_-_min(var(--scroll-area-overflow-y-end,0px),24px)),transparent)]",
  x: "[mask-image:linear-gradient(to_right,transparent,black_min(var(--scroll-area-overflow-x-start,0px),24px),black_calc(100%_-_min(var(--scroll-area-overflow-x-end,0px),24px)),transparent)] " +
    "rtl:[mask-image:linear-gradient(to_left,transparent,black_min(var(--scroll-area-overflow-x-start,0px),24px),black_calc(100%_-_min(var(--scroll-area-overflow-x-end,0px),24px)),transparent)]",
  both: "[mask-image:linear-gradient(to_bottom,transparent,black_min(var(--scroll-area-overflow-y-start,0px),24px),black_calc(100%_-_min(var(--scroll-area-overflow-y-end,0px),24px)),transparent),linear-gradient(to_right,transparent,black_min(var(--scroll-area-overflow-x-start,0px),24px),black_calc(100%_-_min(var(--scroll-area-overflow-x-end,0px),24px)),transparent)] " +
    "rtl:[mask-image:linear-gradient(to_bottom,transparent,black_min(var(--scroll-area-overflow-y-start,0px),24px),black_calc(100%_-_min(var(--scroll-area-overflow-y-end,0px),24px)),transparent),linear-gradient(to_left,transparent,black_min(var(--scroll-area-overflow-x-start,0px),24px),black_calc(100%_-_min(var(--scroll-area-overflow-x-end,0px),24px)),transparent)] [mask-composite:intersect]"
}

/**
 * The element that scrolls. The kit makes it a Tab stop while its content
 * overflows, so the arrow and page keys scroll it; give it a `label` then,
 * so that stop has a name.
 */
export const ScrollAreaViewport = <Msg>(
  h: Html.H<Msg>,
  scrollArea: ScrollAreaParts,
  options: {
    /**
     * Which edges fade while there's more beyond them: `none`, `y`, `x` or
     * `both`. `none` when left out. The fade is dropped while the viewport
     * has keyboard focus, so it doesn't hide the focus outline.
     */
    readonly fade?: ScrollAreaFade | undefined
    /**
     * Names the viewport, such as "Release tags", and makes it a `region`,
     * so a screen reader says what was focused. Set it whenever the content
     * can overflow and holds no focusable element of its own.
     */
    readonly label?: string | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const viewport = scrollArea.viewport(h.div.class(cn(
    "size-full overscroll-contain rounded-[inherit] focus-visible:-outline-offset-2 [&::-webkit-scrollbar]:hidden",
    fades[options.fade ?? "none"],
    // A mask hides the focus outline along with the content, so a focused viewport drops its fade.
    (options.fade ?? "none") === "none" ? "" : "focus-visible:[mask-image:none] rtl:focus-visible:[mask-image:none]",
    options.class
  )))
  return options.label === undefined ? viewport : viewport.attrs({ role: "region", "aria-label": options.label })
}

/** The element around the content. Put padding here, not on the viewport. */
export const ScrollAreaContent = <Msg>(
  h: Html.H<Msg>,
  scrollArea: ScrollAreaParts,
  options: { readonly class?: string | undefined } = {}
) => scrollArea.content(h.div.class(cn(options.class)))

const bars: Record<ScrollAreaOrientation, string> = {
  vertical: "w-2.5 flex-col",
  horizontal: "h-2.5 flex-row"
}

const thumbs: Record<ScrollAreaOrientation, string> = {
  vertical: "w-full",
  horizontal: "h-full"
}

/**
 * A slim scrollbar for one axis, drawn for the mouse. The kit hides it from
 * screen readers. It is `undefined` while its axis doesn't overflow, unless
 * `keepMounted` is set.
 */
export const ScrollAreaScrollbar = <Msg>(
  h: Html.H<Msg>,
  scrollArea: ScrollAreaParts,
  options: {
    /** The axis: `vertical` or `horizontal`. `vertical` when left out. */
    readonly orientation?: ScrollAreaOrientation | undefined
    /** Draws the scrollbar even while its axis doesn't overflow. */
    readonly keepMounted?: boolean | undefined
    /** `hover` shows it while the pointer is over the area or it scrolls; `always` keeps it shown. `hover` when left out. */
    readonly visibility?: ScrollAreaScrollbarVisibility | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const orientation = options.orientation ?? "vertical"
  return scrollArea.scrollbar({
    element: h.div.class(cn(
      "flex touch-none p-0.5 select-none transition-opacity motion-reduce:transition-none",
      bars[orientation],
      (options.visibility ?? "hover") === "hover" ? "opacity-0 data-[hovering]:opacity-100 data-[scrolling]:opacity-100" : "",
      options.class
    )),
    thumb: h.div.class(cn(
      "rounded-full bg-border transition-colors motion-reduce:transition-none hover:bg-muted-foreground/60 " +
        "data-[scrolling]:bg-muted-foreground/60",
      thumbs[orientation]
    )),
    orientation,
    ...(options.keepMounted === undefined ? {} : { keepMounted: options.keepMounted })
  })
}

/** The square where a vertical and a horizontal scrollbar meet. `undefined` unless both axes overflow. */
export const ScrollAreaCorner = <Msg>(
  h: Html.H<Msg>,
  scrollArea: ScrollAreaParts,
  options: { readonly class?: string | undefined } = {}
) => scrollArea.corner(h.div.class(cn("bg-background", options.class)))
