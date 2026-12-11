import { DateTime } from "effect"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Calendar } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What the kit's `Calendar` hands its `view`: the parts these functions draw. */
export type CalendarParts = Component.Headless.Parts<typeof Calendar>

/** One entry of `calendar.months`: a shown month with its own heading, grid, cells and days. */
export type CalendarMonth = CalendarParts["months"][number]

const roots = {
  card: "rounded-md border bg-card p-3",
  ghost: ""
} as const

/**
 * The box around a calendar's header and grids. Keep the same element
 * mounted when the month changes: the kit parks focus on it while the new
 * month's days replace the old ones.
 */
export const CalendarRoot = <Msg>(
  h: Html.H<Msg>,
  calendar: CalendarParts,
  options: {
    /** `card`, the default, draws a hairline border, the card colour and padding. `ghost` draws none, for a calendar inside a popup or another card. */
    readonly variant?: "card" | "ghost" | undefined
    readonly class?: string | undefined
  } = {}
) =>
  calendar.root(
    h.div.class(cn("inline-grid w-fit gap-2 text-[13px]", roots[options.variant ?? "card"], options.class))
  )

const monthOf = (calendar: CalendarParts, month: CalendarMonth | undefined): CalendarMonth =>
  month ?? calendar.months[0]

/**
 * The month's name and year, such as "December 2026". It is a polite live
 * region, so moving to another month reads the new name out: keep it in the
 * tree, and hide it with `class: "sr-only"` rather than leaving it out. It is
 * as tall as `CalendarHeader`'s row, so with several months the grids under
 * a heading and under a header start level.
 */
export const CalendarHeading = <Msg>(
  h: Html.H<Msg>,
  calendar: CalendarParts,
  options: {
    /** Which of `calendar.months` to name. The first when left out. */
    readonly month?: CalendarMonth | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const month = monthOf(calendar, options.month)
  return month.heading(h.div.class(cn("ps-1 text-[13px] leading-7 font-medium", options.class))).children(month.title)
}

const stepClass = "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground " +
  "transition-colors motion-reduce:transition-none hover:bg-accent hover:text-accent-foreground " +
  "disabled:opacity-50 disabled:hover:bg-transparent [&_svg]:size-4"

// A chevron that points to the start or the end of the line, so it turns
// round in a right-to-left layout.
const chevron = <Msg>(h: Html.H<Msg>, towards: "start" | "end") =>
  h.svg.class("rtl:-scale-x-100").attrs({
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "1.5",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true"
  }).children(h.path.attr("d", towards === "start" ? "M10 3.5 5.5 8l4.5 4.5" : "M6 3.5 10.5 8 6 12.5"))

/**
 * The button that shows the month before. It holds only an icon; the kit
 * names it "Previous month" unless you chain an `aria-label` of your own.
 */
export const CalendarPrevious = <Msg>(
  h: Html.H<Msg>,
  calendar: CalendarParts,
  options: { readonly class?: string | undefined } = {}
) => calendar.previous(h.button.class(cn(stepClass, options.class))).children(chevron(h, "start"))

/**
 * The button that shows the month after. It holds only an icon; the kit
 * names it "Next month" unless you chain an `aria-label` of your own.
 */
export const CalendarNext = <Msg>(
  h: Html.H<Msg>,
  calendar: CalendarParts,
  options: { readonly class?: string | undefined } = {}
) => calendar.next(h.button.class(cn(stepClass, options.class))).children(chevron(h, "end"))

/**
 * The row above a grid: the month's name at the start, then the previous
 * and next buttons at the end, in that Tab order. With several months, draw
 * it over the first month and a `CalendarHeading` over each of the others,
 * so the buttons stay beside the first month whether the months sit side
 * by side or wrap under each other.
 */
export const CalendarHeader = <Msg>(
  h: Html.H<Msg>,
  calendar: CalendarParts,
  options: {
    /** Which of `calendar.months` the heading names. The first when left out. */
    readonly month?: CalendarMonth | undefined
    readonly class?: string | undefined
  } = {}
) =>
  h.div.class(cn("flex items-center justify-between gap-2", options.class)).children(
    CalendarHeading(h, calendar, { month: options.month }),
    h.div.class("flex items-center gap-0.5").children(
      CalendarPrevious(h, calendar),
      CalendarNext(h, calendar)
    )
  )

// Every day: a 32px square, a centred number, and the states that aren't
// about selection. A day outside the month keeps the full muted text colour,
// which meets 4.5:1, with no fading. Today carries a dot under its number,
// as well as heavier text, so it isn't told by colour.
const dayBase = "relative inline-flex size-8 items-center justify-center rounded-md text-[13px] tabular-nums " +
  "transition-colors motion-reduce:transition-none " +
  "[&:hover:not(:disabled,[data-selected],[data-in-range],[data-unavailable])]:bg-accent " +
  "[&:hover:not(:disabled,[data-selected],[data-in-range],[data-unavailable])]:text-accent-foreground " +
  "[&[data-outside-month]:not([data-selected],[data-in-range])]:text-muted-foreground " +
  "data-[today]:font-semibold data-[today]:after:absolute data-[today]:after:bottom-1 data-[today]:after:size-1 " +
  "data-[today]:after:rounded-full data-[today]:after:bg-current " +
  "data-[unavailable]:text-muted-foreground data-[unavailable]:line-through " +
  "disabled:text-muted-foreground disabled:opacity-50"

// The single calendar's selected day: filled with the brand colour, in
// heavier text.
const daySelected = "data-[selected]:bg-brand data-[selected]:font-semibold data-[selected]:text-brand-foreground"

/**
 * The month's days as a grid: a row of weekday names, then a row of buttons
 * per week. Only one day is a Tab stop; the arrow keys, Home, End, Page Up
 * and Page Down move between days, and Enter or Space picks one. Each day is
 * named by its full date, such as "Thursday, 11 December 2026".
 */
export const CalendarGrid = <Msg>(
  h: Html.H<Msg>,
  calendar: CalendarParts,
  options: {
    /** Which of `calendar.months` to draw. The first when left out. */
    readonly month?: CalendarMonth | undefined
    /** Returns `true` for a day that is shown but can't be picked. It is struck through and stays focusable, so the arrow keys still stop on it. */
    readonly unavailable?: ((date: DateTime.Utc) => boolean) | undefined
    readonly class?: string | undefined
    /** Classes added to every cell. */
    readonly cellClass?: string | undefined
    /** Replaces the classes that mark the selected day, for a calendar that shows selection its own way, as `#ui/range-calendar` does. The day's size, today, outside-month, unavailable and disabled styles stay. */
    readonly dayClass?: string | undefined
  } = {}
) => {
  const month = monthOf(calendar, options.month)
  const unavailable = options.unavailable
  const dayClass = cn(dayBase, options.dayClass ?? daySelected)
  return month.grid(h.table.class(cn("border-collapse", options.class))).children(
    h.thead.children(
      h.tr.children(
        ...calendar.weekdays.map((weekday, index) =>
          calendar.weekday({
            element: h.th.class("size-8 p-0 text-center font-mono text-[11px] font-normal tracking-[0.08em] text-muted-foreground uppercase"),
            index
          }).children(weekday.short)
        )
      )
    ),
    h.tbody.children(
      ...month.weeks.map((week) =>
        h.tr.children(
          ...week.map((date) =>
            month.cell({ element: h.td.class(cn("p-0 text-center", options.cellClass)), date }).children(
              month.day({
                element: h.button.class(dayClass),
                date,
                unavailable: unavailable === undefined ? false : unavailable(date)
              }).children(String(DateTime.getPartUtc(date, "day")))
            )
          )
        )
      )
    )
  )
}
