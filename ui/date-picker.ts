import type { DateTime } from "effect"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { DatePicker } from "effect/ui/kit"
import { Calendar } from "lucide"
import { cn } from "#lib/cn"
import { Icon } from "#ui/icon"
import { CalendarGrid, CalendarHeading, CalendarNext, CalendarPrevious, CalendarRoot, type CalendarMonth } from "#ui/calendar"
import { type DateFieldLabels, dateFieldLabels, type DateFieldSize, dateFieldVariants, datePattern } from "#ui/date-field"
import { PositionerPopup } from "#ui/positioning"

/** What the kit's `DatePicker` hands its `view`: the parts these functions draw. */
export type DatePickerParts = Component.Headless.Parts<typeof DatePicker>

/**
 * Every piece of text the picker shows or says to a screen reader: the
 * placeholder's letters, as `DateFieldLabels`, and the buttons' names. Pass
 * any of them as `labels` to translate them. Month and day names come from
 * the kit's `locale`.
 */
export type DatePickerLabels = DateFieldLabels & {
  /** Names `DatePickerTrigger`. */
  readonly choose: string
  /** Names the calendar's button for the month before. */
  readonly previousMonth: string
  /** Names the calendar's button for the month after. */
  readonly nextMonth: string
}

/** The English defaults. */
export const datePickerLabels: DatePickerLabels = {
  ...dateFieldLabels,
  choose: "Choose date",
  previousMonth: "Previous month",
  nextMonth: "Next month"
}

/**
 * The box that holds the input with its trigger inside, at the end. It is
 * 176px wide; set another width with `class`, and the input follows. Put
 * `DatePickerInput`, `DatePickerTrigger` and `DatePickerPopup` in it.
 */
export const DatePickerControl = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) => h.div.class(cn("relative inline-flex w-44 items-center", options.class))

/**
 * The text input for the date, in the locale's order, such as `dd/mm/yyyy`,
 * which is also its placeholder. It fills `DatePickerControl` and leaves room
 * for the trigger. Label it with a `<label for>`, an `aria-label` or a
 * `Field`.
 */
export const DatePickerInput = <Msg>(
  h: Html.H<Msg>,
  datePicker: DatePickerParts,
  options: {
    /** Its height and text size: `sm` 28px, `default` 34px, `lg` 40px. Its width comes from `DatePickerControl`. */
    readonly size?: DateFieldSize | undefined
    readonly class?: string | undefined
    /** The `<input>` to draw on, such as `h.input.attr("id", …)` for a `<label for>`, or `field.member(h.input)` inside a `Field`. `h.input` when left out. */
    readonly element?: Html.H<Msg>["input"] | undefined
    /** The letters for each part of the placeholder, such as a translation. See `DatePickerLabels`. */
    readonly labels?: Partial<DatePickerLabels> | undefined
  } = {}
) =>
  datePicker.input(
    (options.element ?? h.input)
      .class(dateFieldVariants({ size: options.size, class: cn("w-full pe-9", options.class) }))
      .attr("placeholder", datePattern({ pattern: datePicker.pattern, labels: options.labels }))
  )

/**
 * The calendar button inside the input, at its end. Enter, Space or a press
 * opens and closes the calendar. It is named `labels.choose`, "Choose date",
 * unless you chain an `aria-label`, such as "Choose the due date".
 */
export const DatePickerTrigger = <Msg>(
  h: Html.H<Msg>,
  datePicker: DatePickerParts,
  options: {
    /** Your own wording for the button's name, such as a translation. See `DatePickerLabels`. */
    readonly labels?: Partial<DatePickerLabels> | undefined
    readonly class?: string | undefined
  } = {}
) =>
  datePicker.trigger(
    h.button.attr("aria-label", options.labels?.choose ?? datePickerLabels.choose).class(cn(
      "absolute end-1 top-1/2 inline-flex size-6.5 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground " +
        "transition-colors motion-reduce:transition-none hover:bg-accent hover:text-accent-foreground " +
        "data-[popup-open]:bg-accent data-[popup-open]:text-accent-foreground disabled:opacity-50 [&_svg]:size-4",
      options.class
    ))
  ).children(
    Icon(h, { icon: Calendar })
  )

/**
 * The floating box the calendar opens in, a `role="dialog"` placed 4px below
 * the input and lined up with its start edge, or above it when there is no
 * room below. Name it with an `aria-label`. It fades in and grows from 97%
 * as it opens; with reduced motion it just appears. Put `DatePickerCalendar`
 * in it.
 */
export const DatePickerPopup = <Msg>(
  h: Html.H<Msg>,
  datePicker: DatePickerParts,
  options: { readonly class?: string | undefined } = {}
) =>
  datePicker.popup(
    PositionerPopup(h, {
      // The kit's popup has no starting style of its own, so the opening
      // transition starts from `@starting-style`.
      class: cn("starting:scale-[0.97] starting:opacity-0", options.class)
    })
  ).forward((popup) =>
    // The gap is padding on the positioner, on the side that faces the
    // input, so the kit measures it when it decides whether the popup fits.
    datePicker.positioner(
      h.div.class(
        "z-50 data-[side=bottom]:pt-1 data-[side=top]:pb-1 data-[side=left]:pr-1 data-[side=right]:pl-1 " +
          "data-[side=inline-start]:pe-1 data-[side=inline-end]:ps-1"
      )
    ).children(popup)
  )

/**
 * The calendar inside `DatePickerPopup`: `#ui/calendar`'s header and grid,
 * without a card of its own. With `months` above 1, the months sit side by
 * side, top-aligned, and wrap under each other on a narrow screen. Each is
 * named; the one pair of previous and next buttons stays beside the first.
 */
export const DatePickerCalendar = <Msg>(
  h: Html.H<Msg>,
  datePicker: DatePickerParts,
  options: {
    /** Returns `true` for a day that is shown but can't be picked. It is struck through and stays focusable. */
    readonly unavailable?: ((date: DateTime.Utc) => boolean) | undefined
    /** Your own wording for the previous and next month buttons, such as a translation. See `DatePickerLabels`. */
    readonly labels?: Partial<DatePickerLabels> | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const labels = { ...datePickerLabels, ...options.labels }
  // `#ui/calendar`'s header, with the buttons named from `labels`.
  const header = (month: CalendarMonth | undefined) =>
    h.div.class("flex items-center justify-between gap-2").children(
      CalendarHeading(h, datePicker, { month }),
      h.div.class("flex items-center gap-0.5").children(
        CalendarPrevious(h, datePicker).attr("aria-label", labels.previousMonth),
        CalendarNext(h, datePicker).attr("aria-label", labels.nextMonth)
      )
    )
  const root = CalendarRoot(h, datePicker, { variant: "ghost", class: options.class })
  const [first, ...rest] = datePicker.months
  if (rest.length === 0) {
    return root.children(
      header(first),
      CalendarGrid(h, datePicker, { month: first, unavailable: options.unavailable })
    )
  }
  return root.children(
    h.div.class("flex flex-wrap items-start gap-4").children(
      ...datePicker.months.map((month, index) =>
        h.div.class("grid content-start gap-2").children(
          index === 0 ? header(month) : CalendarHeading(h, datePicker, { month }),
          CalendarGrid(h, datePicker, { month, unavailable: options.unavailable })
        )
      )
    )
  )
}
