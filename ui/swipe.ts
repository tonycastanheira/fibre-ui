import { cn } from "#lib/cn"

/**
 * How a swiped element looks. `default` adds no surface, for an element that
 * has its own, such as a toast; `row` is a list row on the background;
 * `card` is a bordered card.
 */
export type SwipeVariant = "default" | "row" | "card"

/** The colour of an underlay label, by what the swipe does. */
export type SwipeActionTone = "default" | "brand" | "success" | "warning" | "destructive"

const variants: Record<SwipeVariant, string> = {
  default: "",
  row: "flex min-h-11 items-center gap-3 bg-background px-3 py-2 text-[13px]",
  card: "grid gap-1 rounded-md border bg-card p-3 text-[13px]"
}

/**
 * The classes of an element that the kit's `Swipe.TrackSwipe` moves. It
 * follows the pointer through `--swipe-movement-x` and `--swipe-movement-y`,
 * lifts while you render `data-swiping`, slides back after a short release,
 * and leaves its track the way `data-swipe-direction` says, fading as it
 * goes. Once it has left it is `visibility: hidden`, so the buttons in it
 * can't be reached by Tab or a screen reader: move focus elsewhere when a
 * button in it sends it away. The exit takes 200ms; with reduced motion it
 * is instant.
 */
export const swipeVariants = (
  options: {
    /** `default`, `row` or `card`. `default` when left out. */
    readonly variant?: SwipeVariant | undefined
    readonly class?: string | undefined
  } = {}
): string =>
  cn(
    "relative [translate:var(--swipe-movement-x,0px)_var(--swipe-movement-y,0px)] " +
      "transition-[translate,opacity,box-shadow] duration-200 ease-standard motion-reduce:transition-none " +
      "data-[swiping]:z-10 data-[swiping]:shadow-float data-[swiping]:cursor-grabbing " +
      // Once gone it is hidden as well as transparent, so its buttons leave the Tab order and the accessibility
      // tree. Visibility waits for the exit only on the way out: brought back, it shows at once and can take focus.
      "data-[swipe-direction]:pointer-events-none data-[swipe-direction]:invisible data-[swipe-direction]:opacity-0 " +
      "data-[swipe-direction]:transition-[translate,opacity,box-shadow,visibility] motion-reduce:data-[swipe-direction]:transition-none " +
      "data-[swipe-direction=right]:[translate:calc(var(--swipe-movement-x,0px)_+_100%)_0] " +
      "data-[swipe-direction=left]:[translate:calc(var(--swipe-movement-x,0px)_-_100%)_0] " +
      "data-[swipe-direction=down]:[translate:0_calc(var(--swipe-movement-y,0px)_+_100%)] " +
      "data-[swipe-direction=up]:[translate:0_calc(var(--swipe-movement-y,0px)_-_100%)]",
    variants[options.variant ?? "default"],
    options.class
  )

/**
 * A wrapper for one item of a list whose items swipe away. Once the item
 * inside has `data-swipe-direction`, it waits 120ms for the exit, then folds
 * its height and padding to nothing over 200ms, so the items below slide up.
 * Space the list with padding on the wrappers, such as `pb-2`, not a `gap`;
 * its one child takes no padding or border. Remove the item 340ms after it
 * starts to leave.
 */
export const swipeCollapseVariants = (options: { readonly class?: string | undefined } = {}): string =>
  cn(
    "grid grid-rows-[1fr] transition-[grid-template-rows,padding] delay-120 duration-200 ease-standard motion-reduce:transition-none " +
      "[&>*]:min-h-0 has-[[data-swipe-direction]]:grid-rows-[0fr] has-[[data-swipe-direction]]:p-0",
    options.class
  )

/**
 * The well a swiped element sits in. It clips the element as it leaves and
 * shows the underlay beneath it.
 */
export const swipeTrackVariants = (options: { readonly class?: string | undefined } = {}): string =>
  cn("relative isolate overflow-hidden rounded-md bg-muted", options.class)

/**
 * The layer under a swiped element, uncovered as it moves. Put one
 * `swipeActionVariants` label at each end: the first sits at the left,
 * uncovered by a swipe to the right, and the second at the right, in a
 * right-to-left page too, since swipe directions are physical. Hide the layer
 * from screen readers with `aria-hidden`: the buttons in the element say the
 * same.
 */
export const swipeUnderlayVariants = (options: { readonly class?: string | undefined } = {}): string =>
  cn("absolute inset-0 -z-10 flex items-center justify-between gap-4 px-4 rtl:flex-row-reverse", options.class)

const tones: Record<SwipeActionTone, string> = {
  default: "text-muted-foreground",
  brand: "text-brand",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive"
}

/**
 * One label in the underlay: what a swipe toward it will do. Write a word
 * beside any icon, so the action isn't told by colour alone.
 */
export const swipeActionVariants = (
  options: {
    /** The label's colour: `default`, `brand`, `success`, `warning` or `destructive`. `default` when left out. */
    readonly tone?: SwipeActionTone | undefined
    readonly class?: string | undefined
  } = {}
): string =>
  cn(
    "inline-flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.08em] uppercase [&_svg]:size-3.5",
    tones[options.tone ?? "default"],
    options.class
  )
