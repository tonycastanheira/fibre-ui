import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { ChevronLeft, ChevronRight, type IconNode } from "lucide"
import { cn } from "#lib/cn"
import { Icon } from "#ui/icon"

/** The words the carousel uses. Pass your own to translate them. */
export type CarouselLabels = {
  /** The previous button's name. */
  readonly previous: string
  /** The next button's name. */
  readonly next: string
  /** Names the shown slide and each dot, and is said as the slide changes. */
  readonly slide: (options: { position: number; count: number }) => string
  /** Names the group of dots. */
  readonly picker: string
  /** What a screen reader calls the whole carousel, in place of "region". */
  readonly carousel: string
  /** What a screen reader calls the shown slide, in place of "group". */
  readonly slideRole: string
}

/** The English defaults. */
export const carouselLabels: CarouselLabels = {
  previous: "Previous slide",
  next: "Next slide",
  slide: ({ count, position }) => `Slide ${position} of ${count}`,
  picker: "Choose a slide",
  carousel: "carousel",
  slideRole: "slide"
}

const arrow = <Msg>(h: Html.H<Msg>, icon: IconNode) =>
  // Right to left the previous button is on the right, so the arrows turn round.
  Icon(h, { icon, class: "size-4 rtl:-scale-x-100" })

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
  const control = (label: string, target: number | undefined, icon: IconNode) =>
    h.button
      .class(
        "grid size-8 place-items-center rounded-full border bg-background text-foreground shadow-sm hover:bg-accent " +
          "aria-disabled:pointer-events-none aria-disabled:opacity-40"
      )
      .attrs({ type: "button", "aria-label": label, ...(target === undefined ? { "aria-disabled": "true" } : {}) })
      .on("click", () => (target === undefined ? undefined : options.onIndex(target)))
      .children(arrow(h, icon))
  return h.section
    .class(cn("grid gap-3", options.class))
    .attrs({ "aria-roledescription": labels.carousel, "aria-label": options.label })
    .children(
      h.div
        .class("overflow-hidden rounded-lg")
        .attrs({ role: "group", "aria-roledescription": labels.slideRole, "aria-label": position, "data-slide": String(index) })
        .children(count === 0 ? "" : options.slide(index)),
      h.div.class("flex items-center justify-between gap-3").children(
        control(labels.previous, previous, ChevronLeft),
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
        control(labels.next, next, ChevronRight)
      ),
      h.div.class("sr-only").attrs({ "aria-live": "polite", "aria-atomic": "true" }).children(position)
    )
}
