// The date and time components: calendar, range calendar, date field, time
// field and date picker, drawn with Fibre's parts over the kit.
import { DateTime, Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Calendar, DateField, DatePicker, RangeCalendar, TimeField, TimeOfDay } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { CalendarGrid, CalendarHeader, CalendarRoot } from "../ui/calendar.ts"
import { DateFieldInput } from "../ui/date-field.ts"
import { DatePickerCalendar, DatePickerControl, DatePickerInput, DatePickerPopup, DatePickerTrigger } from "../ui/date-picker.ts"
import { RangeCalendarGrid, RangeCalendarHeader, RangeCalendarRoot } from "../ui/range-calendar.ts"
import { TimeFieldInput } from "../ui/time-field.ts"

const day = (iso: string) => DateTime.makeUnsafe(`${iso}T00:00:00Z`)
const iso = (date: DateTime.Utc | null) => date === null ? "" : DateTime.formatIso(date).slice(0, 10)
const locale = "en-GB"
const today = day("2026-11-26")

const Range = Schema.Struct({ start: Schema.DateTimeUtc, end: Schema.DateTimeUtc })

const Msg = UiSchema.TaggedEnum({
  Picked: { date: Schema.DateTimeUtc },
  Moved: { month: Schema.DateTimeUtc },
  PickedRange: { start: Schema.DateTimeUtc, end: Schema.DateTimeUtc },
  MovedRange: { month: Schema.DateTimeUtc },
  Typed: { date: Schema.NullOr(Schema.DateTimeUtc) },
  Timed: { time: Schema.NullOr(TimeOfDay) },
  Chose: { date: Schema.NullOr(Schema.DateTimeUtc) },
  Opened: { open: Schema.Boolean },
  MovedPicker: { month: Schema.DateTimeUtc }
})

const Page = Html.component({
  name: "Page",
  model: Schema.Struct({
    date: Schema.NullOr(Schema.DateTimeUtc),
    month: Schema.DateTimeUtc,
    range: Schema.NullOr(Range),
    rangeMonth: Schema.DateTimeUtc,
    typed: Schema.NullOr(Schema.DateTimeUtc),
    time: Schema.NullOr(TimeOfDay),
    chosen: Schema.NullOr(Schema.DateTimeUtc),
    open: Schema.Boolean,
    pickerMonth: Schema.DateTimeUtc
  }),
  message: Msg
}).make({
  init: () => ({
    date: day("2026-11-15"),
    month: day("2026-11-01"),
    range: { start: day("2026-11-12"), end: day("2026-11-15") },
    rangeMonth: day("2026-11-01"),
    typed: null,
    time: null,
    chosen: null,
    open: false,
    pickerMonth: day("2026-11-01")
  }),
  update: {
    Picked: ($, { date }) => $.evolve({ date }),
    Moved: ($, { month }) => $.evolve({ month }),
    PickedRange: ($, { end, start }) => $.evolve({ range: { start, end } }),
    MovedRange: ($, { month }) => $.evolve({ rangeMonth: month }),
    Typed: ($, { date }) => $.evolve({ typed: date }),
    Timed: ($, { time }) => $.evolve({ time }),
    Chose: ($, { date }) => $.evolve({ chosen: date }),
    Opened: ($, { open }) => $.evolve({ open }),
    MovedPicker: ($, { month }) => $.evolve({ pickerMonth: month })
  },
  view: (h, model) =>
    h.div.children(
      h.section.attr("aria-label", "Single").children(
        Calendar(h, {
          key: "single",
          props: { value: model.date, month: model.month, today, locale },
          onEmit: {
            Picked: ({ date }) => Msg.Picked({ date }),
            RequestedMonth: ({ month }) => Msg.Moved({ month })
          },
          view: (calendar) =>
            CalendarRoot(h, calendar).children(
              CalendarHeader(h, calendar),
              CalendarGrid(h, calendar, { unavailable: (date) => DateTime.getPartUtc(date, "day") === 18 })
            )
        })
      ),
      h.section.attr("aria-label", "Range").children(
        RangeCalendar(h, {
          key: "range",
          props: { value: model.range, month: model.rangeMonth, today, locale },
          onEmit: {
            Picked: ({ end, start }) => Msg.PickedRange({ start, end }),
            RequestedMonth: ({ month }) => Msg.MovedRange({ month })
          },
          view: (rangeCalendar) =>
            RangeCalendarRoot(h, rangeCalendar, { variant: "ghost" }).children(
              RangeCalendarHeader(h, rangeCalendar),
              RangeCalendarGrid(h, rangeCalendar)
            )
        })
      ),
      DateField(h, {
        key: "date-field",
        props: { value: model.typed, locale },
        onEmit: { Committed: ({ date }) => Msg.Typed({ date }) },
        view: (dateField) => DateFieldInput(h, dateField, { element: h.input.attr("aria-label", "Date of birth") })
      }),
      TimeField(h, {
        key: "time-field",
        props: { value: model.time, locale },
        onEmit: { Committed: ({ time }) => Msg.Timed({ time }) },
        view: (timeField) => TimeFieldInput(h, timeField, { size: "sm", element: h.input.attr("aria-label", "Shift starts") })
      }),
      DatePicker(h, {
        key: "picker",
        props: { value: model.chosen, open: model.open, month: model.pickerMonth, today, locale },
        onEmit: {
          Picked: ({ date }) => Msg.Chose({ date }),
          RequestedOpen: () => Msg.Opened({ open: true }),
          RequestedClose: () => Msg.Opened({ open: false }),
          RequestedMonth: ({ month }) => Msg.MovedPicker({ month })
        },
        view: (datePicker) =>
          DatePickerControl(h).children(
            DatePickerInput(h, datePicker, { element: h.input.attr("aria-label", "Appointment") }),
            DatePickerTrigger(h, datePicker).attr("aria-label", "Choose the appointment date"),
            DatePickerPopup(h, datePicker).attr("aria-label", "Appointment date").children(DatePickerCalendar(h, datePicker))
          )
      }),
      h.output.attrs({
        "data-date": iso(model.date),
        "data-month": iso(model.month),
        "data-range": model.range === null ? "" : `${iso(model.range.start)}/${iso(model.range.end)}`,
        "data-typed": iso(model.typed),
        "data-time": model.time ?? "",
        "data-chosen": iso(model.chosen),
        "data-open": String(model.open)
      })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const output = Locator.tag("output")
const within = (region: string, locator: Locator.Locator) =>
  Locator.inside(HtmlLocator.role("region", { name: region }), locator)
const dayButton = (region: string, name: RegExp) => within(region, HtmlLocator.role("button", { name }))

describe("Calendar", () => {
  test("a grid named by its month, with the picked day selected and today current", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(within("Single", HtmlLocator.role("grid", { name: "November 2026" }))).toHaveCount(1)
        yield* p.expect(within("Single", Locator.attr("aria-selected", "true"))).toHaveCount(1)
        yield* p.expect(dayButton("Single", /15 November 2026/)).toHaveAttribute("data-selected", "")
        yield* p.expect(dayButton("Single", /26 November 2026/)).toHaveAttribute("aria-current", "date")
        yield* p.expect(dayButton("Single", /18 November 2026/)).toHaveAttribute("aria-disabled", "true")
        yield* p.expect(within("Single", HtmlLocator.role("button", { name: "Previous month" }))).toHaveCount(1)
      })
    ))

  test("days outside the month keep the full muted text colour, without fading", () =>
    play((p) =>
      Effect.gen(function*() {
        const outside = dayButton("Single", /30 October 2026/)
        yield* p.expect(outside).toHaveAttribute("data-outside-month", "")
        yield* p.expect(Locator.and(outside, Locator.className("[&[data-outside-month]:not([data-selected],[data-in-range])]:text-muted-foreground"))).toHaveCount(1)
        yield* p.expect(within("Single", Locator.and(Locator.tag("button"), Locator.attr("class", /opacity-(?!50)/)))).toHaveCount(0)
      })
    ))

  test("a press picks a day; an unavailable day picks nothing", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(dayButton("Single", /20 November 2026/))
        yield* p.expect(output).toHaveAttribute("data-date", "2026-11-20")
        yield* p.click(dayButton("Single", /18 November 2026/))
        yield* p.expect(output).toHaveAttribute("data-date", "2026-11-20")
      })
    ))

  test("the arrow keys move focus by day and week, Page Down and Next by month", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(dayButton("Single", /15 November 2026/)).toHaveAttribute("tabindex", "0")
        yield* p.focus(dayButton("Single", /15 November 2026/))
        yield* p.keydown(dayButton("Single", /15 November 2026/), "ArrowRight")
        yield* p.expect(dayButton("Single", /16 November 2026/)).toBeFocused()
        yield* p.keydown(dayButton("Single", /16 November 2026/), "ArrowDown")
        yield* p.expect(dayButton("Single", /23 November 2026/)).toBeFocused()
        yield* p.keydown(dayButton("Single", /23 November 2026/), "PageDown")
        yield* p.expect(output).toHaveAttribute("data-month", "2026-12-01")
        yield* p.expect(within("Single", HtmlLocator.role("grid", { name: "December 2026" }))).toHaveCount(1)
        yield* p.click(within("Single", HtmlLocator.role("button", { name: "Next month" })))
        yield* p.expect(output).toHaveAttribute("data-month", "2027-01-01")
      })
    ))
})

describe("RangeCalendar", () => {
  test("a multi-selectable grid with every day of the range selected", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(within("Range", HtmlLocator.role("grid", { name: "November 2026" }))).toHaveAttribute("aria-multiselectable", "true")
        yield* p.expect(within("Range", Locator.attr("aria-selected", "true"))).toHaveCount(4)
        yield* p.expect(dayButton("Range", /12 November 2026/)).toHaveAttribute("data-range-start", "")
        yield* p.expect(dayButton("Range", /15 November 2026/)).toHaveAttribute("data-range-end", "")
        yield* p.expect(dayButton("Range", /13 November 2026/)).toHaveAttribute("data-in-range", "")
      })
    ))

  test("days between the ends carry a brand rule, not only a colour", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(
          dayButton("Range", /13 November 2026/),
          Locator.attr("class", /shadow-\[inset_0_1px_0_var\(--color-brand\)/)
        )).toHaveCount(1)
      })
    ))

  test("two presses pick a range in order; Escape drops a start", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(dayButton("Range", /20 November 2026/))
        yield* p.keydown(dayButton("Range", /20 November 2026/), "Escape")
        yield* p.click(dayButton("Range", /\b9 November 2026/))
        yield* p.click(dayButton("Range", /\b3 November 2026/))
        yield* p.expect(output).toHaveAttribute("data-range", "2026-11-03/2026-11-09")
      })
    ))
})

describe("DateField and TimeField", () => {
  test("the date field shows the locale's pattern and commits on Enter", () =>
    play((p) =>
      Effect.gen(function*() {
        const field = HtmlLocator.role("textbox", { name: "Date of birth" })
        yield* p.expect(field).toHaveAttribute("placeholder", "dd/mm/yyyy")
        yield* p.expect(Locator.and(field, Locator.className("h-8.5"))).toHaveCount(1)
        yield* p.type(field, "03/04/1990")
        yield* p.keydown(field, "Enter")
        yield* p.expect(output).toHaveAttribute("data-typed", "1990-04-03")
        yield* p.type(field, "31/02/1990")
        yield* p.keydown(field, "Enter")
        yield* p.expect(field).toHaveValue("31/02/1990")
        yield* p.expect(output).toHaveAttribute("data-typed", "1990-04-03")
      })
    ))

  test("the time field reads 24-hour text and commits on Enter", () =>
    play((p) =>
      Effect.gen(function*() {
        const field = HtmlLocator.role("textbox", { name: "Shift starts" })
        yield* p.expect(field).toHaveAttribute("placeholder", "hh:mm")
        yield* p.expect(Locator.and(field, Locator.className("h-7"), Locator.className("w-26"))).toHaveCount(1)
        yield* p.type(field, "14:30")
        yield* p.keydown(field, "Enter")
        yield* p.expect(output).toHaveAttribute("data-time", "14:30")
      })
    ))
})

describe("DatePicker", () => {
  test("the trigger opens a named dialog with the calendar; a day closes it and fills the input", () =>
    play((p) =>
      Effect.gen(function*() {
        const trigger = HtmlLocator.role("button", { name: "Choose the appointment date" })
        yield* p.expect(trigger).toHaveAttribute("aria-haspopup", "dialog")
        yield* p.expect(trigger).toHaveAttribute("aria-expanded", "false")
        yield* p.click(trigger)
        yield* p.expect(output).toHaveAttribute("data-open", "true")
        yield* p.expect(trigger).toHaveAttribute("aria-expanded", "true")
        const dialog = HtmlLocator.role("dialog", { name: "Appointment date" })
        yield* p.expect(dialog).toHaveCount(1)
        yield* p.expect(Locator.inside(dialog, HtmlLocator.role("grid", { name: "November 2026" }))).toHaveCount(1)
        yield* p.click(Locator.inside(dialog, HtmlLocator.role("button", { name: /10 November 2026/ })))
        yield* p.expect(output).toHaveAttribute("data-chosen", "2026-11-10")
        yield* p.expect(output).toHaveAttribute("data-open", "false")
        yield* p.expect(HtmlLocator.role("textbox", { name: "Appointment" })).toHaveValue("10/11/2026")
      })
    ))

  test("the input commits a typed date", () =>
    play((p) =>
      Effect.gen(function*() {
        const field = HtmlLocator.role("textbox", { name: "Appointment" })
        yield* p.expect(field).toHaveAttribute("placeholder", "dd/mm/yyyy")
        yield* p.type(field, "01/12/2026")
        yield* p.keydown(field, "Enter")
        yield* p.expect(output).toHaveAttribute("data-chosen", "2026-12-01")
      })
    ))
})
