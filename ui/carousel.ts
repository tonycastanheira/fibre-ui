import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** The words the carousel uses. Pass your own to translate them. */
export type CarouselLabels = {
  readonly previous: string
  readonly next: string
  readonly slide: (options: { position: number; count: number }) => string
  readonly picker: string
}

export const carouselLabels: CarouselLabels = {
  previous: "Previous slide",
  next: "Next slide",
  slide: ({ count, position }) => `Slide ${position} of ${count}`,
  picker: "Choose a slide"
}

const arrow = <Msg>(h: Html.H<Msg>, d: string) =>
  // Right to left the previous button is on the right, so the arrows turn round.
  h.svg.class("size-4 rtl:-scale-x-100").attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
    h.path.attrs({ d, fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
  )

/**
 * Slides shown one at a time, with buttons for the previous and next and a
 * dot for each, as the WAI-ARIA carousel pattern describes. It never moves by
 * itself, so nothing changes while someone reads. Each slide is a group named
 * "Slide 2 of 5", and moving says the new position to a screen reader.
 *
 * It holds no state: pass `index`, and apply `onIndex`. The buttons stop at
 * either end unless `loop` is set.
 */
export const Carousel = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Names the carousel for a screen reader, such as "Screenshots". Not shown. */
    readonly label: string
    /** How many slides there are. */
    readonly count: number
    /** Draws the slide at an index, from 0. Only the current slide is drawn. */
    readonly slide: (index: number) => View.Content<Msg>
    /** The slide shown, from 0. Kept between 0 and `count - 1`. */
    readonly index: number
    /** The message to send with the index to show next, from the buttons or a dot. */
    readonly onIndex: (index: number) => Msg
    /** Lets previous and next wrap around at either end. Off by default, so they stop. */
    readonly loop?: boolean | undefined
    /** Replaces some of the words it uses, to translate them. */
    readonly labels?: Partial<CarouselLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...carouselLabels, ...options.labels }
  const { count } = options
  const index = Math.min(Math.max(0, options.index), Math.max(0, count - 1))
  const loop = options.loop === true
  const previous = index > 0 ? index - 1 : loop ? count - 1 : undefined
  const next = index < count - 1 ? index + 1 : loop ? 0 : undefined
  const position = labels.slide({ position: index + 1, count })
  const control = (label: string, target: number | undefined, d: string) =>
    h.button
      .class(
        "grid size-8 place-items-center rounded-full border bg-background text-foreground shadow-sm hover:bg-accent " +
          "aria-disabled:pointer-events-none aria-disabled:opacity-40"
      )
      .attrs({ type: "button", "aria-label": label, ...(target === undefined ? { "aria-disabled": "true" } : {}) })
      .on("click", () => (target === undefined ? undefined : options.onIndex(target)))
      .children(arrow(h, d))
  return h.section
    .class(cn("grid gap-3", options.class))
    .attrs({ "aria-roledescription": "carousel", "aria-label": options.label })
    .children(
      h.div
        .class("overflow-hidden rounded-lg")
        .attrs({ role: "group", "aria-roledescription": "slide", "aria-label": position, "data-slide": String(index) })
        .children(count === 0 ? "" : options.slide(index)),
      h.div.class("flex items-center justify-between gap-3").children(
        control(labels.previous, previous, "M10 3L5 8l5 5"),
        h.div.class("flex flex-wrap justify-center").attrs({ role: "group", "aria-label": labels.picker }).children(
          ...Array.from({ length: count }, (_, each) =>
            // The button is a 24px target; the dot drawn inside it stays 8px tall.
            h.button
              .class("group/dot grid h-6 min-w-6 place-items-center rounded-full")
              .attrs({
                type: "button",
                "aria-label": labels.slide({ position: each + 1, count }),
                "data-dot": String(each),
                ...(each === index ? { "aria-current": "true" } : {})
              })
              .on("click", () => options.onIndex(each))
              .children(
                h.span
                  .class(cn(
                    "block h-2 rounded-full transition-[width,background-color] motion-reduce:transition-none",
                    each === index ? "w-5 bg-foreground" : "w-2 bg-muted-foreground/40 group-hover/dot:bg-muted-foreground"
                  ))
                  .attr("aria-hidden", "true")
              )
          )
        ),
        control(labels.next, next, "M6 3l5 5-5 5")
      ),
      h.div.class("sr-only").attrs({ "aria-live": "polite", "aria-atomic": "true" }).children(position)
    )
}
