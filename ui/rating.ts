import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"
import type { RadioGroupParts } from "#ui/radio-group"

const sizes = {
  sm: { group: "[&>button]:size-6 [&_svg]:size-4", star: "size-4" },
  default: { group: "[&>button]:size-6 [&_svg]:size-5", star: "size-5" },
  lg: { group: "[&>button]:size-8 [&_svg]:size-7", star: "size-7" }
} as const

/** The size of the stars: `sm` is 16px, `default` 20px and `lg` 28px. */
export type RatingSize = keyof typeof sizes

// A five-pointed star in a 24px box.
const starPath = "M12 2l2.35 6.76 7.16.15-5.7 4.33 2.07 6.85L12 16l-5.88 4.09 2.07-6.85-5.7-4.33 7.16-.15z"

/**
 * The items of a rating out of `max`, for the kit's `RadioGroup`: values
 * `"1"` up to `"5"` by default.
 */
export const ratingItems = (max = 5): ReadonlyArray<{ readonly value: string }> =>
  Array.from({ length: max }, (_, index) => ({ value: String(index + 1) }))

/**
 * The row of stars, drawn on the kit's radio group `root`: one Tab stop,
 * and the arrow keys move and pick. Name it with `aria-labelledby` or
 * `aria-label`. While the pointer is over it, the stars up to the one
 * under the pointer preview the rating, unless it is read-only or disabled.
 */
export const RatingRoot = <Msg>(
  h: Html.H<Msg>,
  group: RadioGroupParts,
  options: {
    /** The size of every star: `sm` (16px), `default` (20px) or `lg` (28px). Each star's press area is at least 24px. */
    readonly size?: RatingSize | undefined
    readonly class?: string | undefined
  } = {}
) =>
  group.root(h.div.class(cn(
    "inline-flex items-center",
    sizes[options.size ?? "default"].group,
    !group.disabled && !group.readOnly &&
      // Only where the pointer can hover, so a tap on a touch screen leaves no preview behind.
      "[@media(hover:hover)]:[&:hover>button]:text-brand [@media(hover:hover)]:[&:hover>button_svg]:fill-current " +
        "[@media(hover:hover)]:[&>button:hover~button]:text-muted-foreground [@media(hover:hover)]:[&>button:hover~button_svg]:fill-transparent",
    options.class
  )))

/**
 * One star, drawn on the kit's `radio`. Stars up to `rating` are solid and
 * in the brand colour; the rest are outlines, so the rating reads by shape
 * as well as colour. It is named "1 star", "2 stars" and so on.
 */
export const RatingStar = <Msg>(
  h: Html.H<Msg>,
  group: RadioGroupParts,
  options: {
    /** The star's value, from `ratingItems`: `"1"` up to the maximum. */
    readonly value: string
    /** The current rating as a number, or `null` for none. Stars up to it are filled. */
    readonly rating: number | null
    /** The star's name for a screen reader. "1 star", "2 stars" and so on when left out. */
    readonly label?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const filled = options.rating !== null && Number(options.value) <= options.rating
  return group.radio({
    element: h.button
      .class(cn(
        "inline-grid place-items-center rounded-sm transition-[color,transform] motion-reduce:transition-none active:scale-90 " +
          "disabled:opacity-50 data-readonly:cursor-default data-readonly:active:scale-100",
        filled ? "text-brand" : "text-muted-foreground",
        options.class
      ))
      .attrs({
        "aria-label": options.label ?? (options.value === "1" ? "1 star" : `${options.value} stars`),
        ...(filled ? { "data-filled": "" } : {})
      }),
    value: options.value
  }).children(
    h.svg
      .class(cn("pointer-events-none stroke-current", filled ? "fill-current" : "fill-transparent"))
      .attrs({ viewBox: "0 0 24 24", "stroke-width": "1.5", "stroke-linejoin": "round", "aria-hidden": "true" })
      .children(h.path.attrs({ d: starPath }))
  )
}

/**
 * A score people can't change, such as an average, drawn as stars that
 * fill to their share, so 4.5 shows four and a half. It is one image,
 * named "4.5 out of 5", and isn't focusable.
 */
export const RatingDisplay = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The score to show. It can be fractional: each star fills to its share. */
    readonly value: number
    /** How many stars to draw. 5 when left out. */
    readonly max?: number | undefined
    /** The size of the stars: `sm` (16px), `default` (20px) or `lg` (28px). */
    readonly size?: RatingSize | undefined
    readonly class?: string | undefined
  }
) => {
  const max = options.max ?? 5
  const value = Math.min(max, Math.max(0, options.value))
  const star = sizes[options.size ?? "default"].star
  const icon = (fill: string) =>
    h.svg
      .class(cn("stroke-current", star, fill))
      .attrs({ viewBox: "0 0 24 24", "stroke-width": "1.5", "stroke-linejoin": "round", "aria-hidden": "true" })
      .children(h.path.attrs({ d: starPath }))
  return h.div
    .class(cn("inline-flex items-center gap-0.5", options.class))
    .attrs({ role: "img", "aria-label": `${Math.round(value * 10) / 10} out of ${max}` })
    .children(
      ...Array.from({ length: max }, (_, index) => {
        const share = Math.min(1, Math.max(0, value - index))
        return h.span.class("relative inline-grid shrink-0 text-muted-foreground").children(
          icon("fill-transparent"),
          share === 0 ? "" : h.span
            .class("absolute inset-y-0 start-0 overflow-hidden text-brand")
            .style({ width: `${share * 100}%` })
            .children(icon("fill-current"))
        )
      })
    )
}

/** Text beside the stars, such as the score in words. Give it `aria-hidden` if it repeats what a screen reader already hears. */
export const RatingLabel = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.span.class(cn("ms-2 text-[13px] text-muted-foreground tabular-nums", options.class))
