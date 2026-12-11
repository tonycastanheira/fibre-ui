// Regressions found driving the date components in a browser: the
// two-month layouts and the date picker's gap below its input.
import { DateTime, Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Calendar, DatePicker } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { CalendarGrid, CalendarHeader, CalendarHeading, CalendarRoot } from "../ui/calendar.ts"
import { DatePickerCalendar, DatePickerControl, DatePickerInput, DatePickerPopup, DatePickerTrigger } from "../ui/date-picker.ts"

const day = (iso: string) => DateTime.makeUnsafe(`${iso}T00:00:00Z`)
const today = day("2026-11-26")
const locale = "en-GB"

const Msg = UiSchema.TaggedEnum({
  Picked: { date: Schema.NullOr(Schema.DateTimeUtc) },
  Opened: { open: Schema.Boolean },
  Moved: { month: Schema.DateTimeUtc }
})

const Page = Html.component({
  name: "QaDatesPage",
  model: Schema.Struct({ date: Schema.NullOr(Schema.DateTimeUtc), open: Schema.Boolean, month: Schema.DateTimeUtc }),
  message: Msg
}).make({
  init: () => ({ date: null, open: false, month: day("2026-11-01") }),
  update: {
    Picked: ($, { date }) => $.evolve({ date }),
    Opened: ($, { open }) => $.evolve({ open }),
    Moved: ($, { month }) => $.evolve({ month })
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
          view: (calendar) => CalendarRoot(h, calendar).children(CalendarHeader(h, calendar), CalendarGrid(h, calendar))
        })
      ),
      h.section.attr("aria-label", "Two").children(
        Calendar(h, {
          key: "two",
          props: { value: model.date, month: model.month, today, locale, months: 2 },
          onEmit: {
            Picked: ({ date }) => Msg.Picked({ date }),
            RequestedMonth: ({ month }) => Msg.Moved({ month })
          },
          view: (calendar) =>
            CalendarRoot(h, calendar).children(
              ...calendar.months.map((month, index) =>
                index === 0 ? CalendarHeader(h, calendar, { month }) : CalendarHeading(h, calendar, { month })
              )
            )
        })
      ),
      DatePicker(h, {
        key: "picker",
        props: { value: model.date, open: model.open, month: model.month, today, locale, months: 2 },
        onEmit: {
          Picked: ({ date }) => Msg.Picked({ date }),
          RequestedOpen: () => Msg.Opened({ open: true }),
          RequestedClose: () => Msg.Opened({ open: false }),
          RequestedMonth: ({ month }) => Msg.Moved({ month })
        },
        view: (datePicker) =>
          DatePickerControl(h).children(
            DatePickerInput(h, datePicker, { element: h.input.attr("aria-label", "Appointment") }),
            DatePickerTrigger(h, datePicker).attr("aria-label", "Choose the appointment date"),
            DatePickerPopup(h, datePicker).attr("aria-label", "Appointment date").children(DatePickerCalendar(h, datePicker))
          )
      })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const dialog = HtmlLocator.role("dialog", { name: "Appointment date" })
const within = (region: string, locator: Locator.Locator) =>
  Locator.inside(HtmlLocator.role("region", { name: region }), locator)

describe("Calendar heading", () => {
  test("is as tall as the header row, so grids under a heading and under a header start level", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(within("Two", Locator.and(Locator.text("December 2026"), Locator.className("leading-7")))).toHaveCount(1)
        yield* p.expect(within("Single", Locator.and(Locator.text("November 2026"), Locator.className("leading-7")))).toHaveCount(1)
        yield* p.expect(within("Two", HtmlLocator.role("button", { name: "Previous month" }))).toHaveCount(1)
      })
    ))
})

describe("DatePicker with two months", () => {
  const open = (p: Effect.Success<typeof mount>) => p.click(HtmlLocator.role("button", { name: "Choose the appointment date" }))

  test("keeps one pair of month buttons, in the first month's column", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* open(p)
        const month = Locator.inside(dialog, Locator.className("content-start"))
        yield* p.expect(month).toHaveCount(2)
        yield* p.expect(Locator.inside(dialog, HtmlLocator.role("button", { name: "Previous month" }))).toHaveCount(1)
        yield* p.expect(Locator.inside(dialog, HtmlLocator.role("button", { name: "Next month" }))).toHaveCount(1)
        // The first column holds the November grid and both buttons; the second only December's grid.
        const first = Locator.and(month, Locator.not(Locator.inside(month, Locator.text("December 2026"))))
        yield* p.expect(Locator.inside(first, HtmlLocator.role("button", { name: "Next month" }))).toHaveCount(1)
        yield* p.expect(Locator.inside(first, HtmlLocator.role("grid", { name: "November 2026" }))).toHaveCount(1)
      })
    ))

  test("tops the months, so a five-week month doesn't stretch beside a six-week one", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* open(p)
        yield* p.expect(Locator.inside(dialog, Locator.className("items-start"))).toHaveCount(1)
      })
    ))

  test("leaves a 4px gap between the input and the popup on whichever side it opens", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* open(p)
        const positioner = Locator.and(Locator.className("data-[side=bottom]:pt-1"), Locator.className("data-[side=top]:pb-1"))
        yield* p.expect(positioner).toHaveCount(1)
        yield* p.expect(positioner).toHaveAttribute("data-side", "bottom")
      })
    ))
})
