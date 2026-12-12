import type { DateTime } from "effect"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { RangeCalendar } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { CalendarGrid, CalendarHeading, CalendarNext, CalendarPrevious, CalendarRoot } from "#ui/calendar"

/** What the kit's `RangeCalendar` hands its `view`: the parts these functions draw. */
export type RangeCalendarParts = Component.Headless.Parts<typeof RangeCalendar>

type RangeCalendarMonth = RangeCalendarParts["months"][number]

/**
 * Every piece of text the range calendar says of its own: the month
 * buttons' names. Month names, weekdays and each day's name come from the
 * kit, written for its `locale` prop.
 */
export type RangeCalendarLabels = {
  /** Names the button that shows the month before. */
  readonly previous: string
  /** Names the button that shows the month after. */
  readonly next: string
}

/** The English defaults, the names the kit gives the buttons. */
export const rangeCalendarLabels: RangeCalendarLabels = {
  previous: "Previous month",
  next: "Next month"
}

/**
 * The box around a range calendar's header and grid. Keep the same element
 * mounted when the month changes, so focus stays in the calendar.
 */
export const RangeCalendarRoot = <Msg>(
  h: Html.H<Msg>,
  rangeCalendar: RangeCalendarParts,
  options: {
    /** `card`, the default, draws a hairline border, the card colour and padding. `ghost` draws none, for a calendar inside a popup or another card. */
    readonly variant?: "card" | "ghost" | undefined
    readonly class?: string | undefined
  } = {}
) => CalendarRoot(h, rangeCalendar, options)

/**
 * The row above the grid: the month's name, a polite live region, then the
 * previous and next buttons, named "Previous month" and "Next month" unless
 * `labels` says otherwise. It is drawn as `#ui/calendar`'s header.
 */
export const RangeCalendarHeader = <Msg>(
  h: Html.H<Msg>,
  rangeCalendar: RangeCalendarParts,
  options: {
    /** Which of `rangeCalendar.months` the heading names. The first when left out. */
    readonly month?: RangeCalendarMonth | undefined
    /** The buttons' names in another language. Each falls back to its English default in `rangeCalendarLabels`. */
    readonly labels?: Partial<RangeCalendarLabels> | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const labels = { ...rangeCalendarLabels, ...options.labels }
  return h.div.class(cn("flex items-center justify-between gap-2", options.class)).children(
    CalendarHeading(h, rangeCalendar, { month: options.month }),
    h.div.class("flex items-center gap-0.5").children(
      CalendarPrevious(h, rangeCalendar).attr("aria-label", labels.previous),
      CalendarNext(h, rangeCalendar).attr("aria-label", labels.next)
    )
  )
}

// The range as it shows: the first and last days filled with the brand
// colour in heavier text, and the days between on a soft brand band with a
// brand rule along its top and bottom edges. The rules mark the range by
// shape as well as colour. The ends square off on the side that meets the
// band.
const rangeDay = "data-[range-start]:bg-brand data-[range-start]:font-semibold data-[range-start]:text-brand-foreground " +
  "data-[range-end]:bg-brand data-[range-end]:font-semibold data-[range-end]:text-brand-foreground " +
  "[&[data-range-start]:not([data-range-end])]:rounded-e-none [&[data-range-end]:not([data-range-start])]:rounded-s-none " +
  "[&[data-in-range]:not([data-range-start],[data-range-end])]:rounded-none " +
  "[&[data-in-range]:not([data-range-start],[data-range-end])]:bg-brand-soft " +
  "[&[data-in-range]:not([data-range-start],[data-range-end])]:text-brand-soft-foreground " +
  "[&[data-in-range]:not([data-range-start],[data-range-end])]:shadow-[inset_0_1px_0_var(--color-brand),inset_0_-1px_0_var(--color-brand)] " +
  // A dark theme's soft brand can be as strong as the brand itself, so the
  // ends would melt into the band: there the band is the brand mixed with
  // what is behind it, darker than the ends, under the page's own text.
  "dark:[&[data-in-range]:not([data-range-start],[data-range-end])]:bg-[color-mix(in_oklab,var(--color-brand)_30%,transparent)] " +
  "dark:[&[data-in-range]:not([data-range-start],[data-range-end])]:text-foreground"

/**
 * The month's days as a grid, drawn as `#ui/calendar`'s grid with the
 * range's look. The first press sets the start and the second the end;
 * until then the range follows the pointer and keyboard focus.
 */
export const RangeCalendarGrid = <Msg>(
  h: Html.H<Msg>,
  rangeCalendar: RangeCalendarParts,
  options: {
    /** Which of `rangeCalendar.months` to draw. The first when left out. */
    readonly month?: RangeCalendarMonth | undefined
    /** Returns `true` for a day that can't start or end the range. It is struck through and stays focusable, but pressing it does nothing. */
    readonly unavailable?: ((date: DateTime.Utc) => boolean) | undefined
    readonly class?: string | undefined
  } = {}
) => CalendarGrid(h, rangeCalendar, { ...options, dayClass: rangeDay })
