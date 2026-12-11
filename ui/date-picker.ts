import type { DateTime } from "effect"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { DatePicker } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { CalendarGrid, CalendarHeader, CalendarHeading, CalendarRoot } from "#ui/calendar"
import { type DateFieldSize, dateFieldVariants } from "#ui/date-field"
import { PositionerPopup } from "#ui/positioning"

/** What the kit's `DatePicker` hands its `view`: the parts these functions draw. */
export type DatePickerParts = Component.Headless.Parts<typeof DatePicker>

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
  } = {}
) =>
  datePicker.input(
    (options.element ?? h.input)
      .class(dateFieldVariants({ size: options.size, class: cn("w-full pe-9", options.class) }))
      .attr("placeholder", datePicker.pattern)
  )

/**
 * The calendar button inside the input, at its end. Enter, Space or a press
 * opens and closes the calendar. The kit names it "Choose date" in English
 * unless you chain an `aria-label`, such as "Choose the due date".
 */
export const DatePickerTrigger = <Msg>(
  h: Html.H<Msg>,
  datePicker: DatePickerParts,
  options: { readonly class?: string | undefined } = {}
) =>
  datePicker.trigger(
    h.button.class(cn(
      "absolute end-1 top-1/2 inline-flex size-6.5 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground " +
        "transition-colors motion-reduce:transition-none hover:bg-accent hover:text-accent-foreground " +
        "data-[popup-open]:bg-accent data-[popup-open]:text-accent-foreground disabled:opacity-50 [&_svg]:size-4",
      options.class
    ))
  ).children(
    h.svg.attrs({
      viewBox: "0 0 16 16",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "1.5",
      "stroke-linecap": "round",
      "aria-hidden": "true"
    }).children(
      h.rect.attrs({ x: "2.5", y: "3.5", width: "11", height: "10", rx: "1.5" }),
      h.path.attr("d", "M2.5 6.5h11M5.5 2v3M10.5 2v3")
    )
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
    readonly class?: string | undefined
  } = {}
) => {
  const root = CalendarRoot(h, datePicker, { variant: "ghost", class: options.class })
  const [first, ...rest] = datePicker.months
  if (rest.length === 0) {
    return root.children(
      CalendarHeader(h, datePicker),
      CalendarGrid(h, datePicker, { month: first, unavailable: options.unavailable })
    )
  }
  return root.children(
    h.div.class("flex flex-wrap items-start gap-4").children(
      ...datePicker.months.map((month, index) =>
        h.div.class("grid content-start gap-2").children(
          index === 0 ? CalendarHeader(h, datePicker, { month }) : CalendarHeading(h, datePicker, { month }),
          CalendarGrid(h, datePicker, { month, unavailable: options.unavailable })
        )
      )
    )
  )
}
