import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RangeCalendar } from "effect/ui/kit"
import { CalendarHeading } from "#ui/calendar"
import { RangeCalendarGrid, RangeCalendarHeader, RangeCalendarRoot } from "#ui/range-calendar"

export const meta = { title: "Two months", about: "A range that crosses a month end reads best with both months in view: pass `months: 2` and draw a grid for each, under a `RangeCalendarHeader` for the first and a `CalendarHeading` for the second." }

const Message = UiSchema.TaggedEnum({
  Picked: { start: Schema.DateTimeUtc, end: Schema.DateTimeUtc },
  Moved: { month: Schema.DateTimeUtc }
})

const Demo = Html.component({
  name: "ExampleRangeCalendarTwoMonths",
  model: Schema.Struct({
    range: Schema.NullOr(Schema.Struct({ start: Schema.DateTimeUtc, end: Schema.DateTimeUtc })),
    month: Schema.DateTimeUtc,
    today: Schema.DateTimeUtc
  }),
  message: Message
}).make({
  init: () => {
    const today = DateTime.removeTime(DateTime.setZone(DateTime.nowUnsafe(), DateTime.zoneMakeLocal()))
    return { range: null, month: DateTime.startOf(today, "month"), today }
  },
  update: {
    Picked: ($, { end, start }) => $.evolve({ range: { start, end } }),
    Moved: ($, { month }) => $.evolve({ month })
  },
  view: (h, model) =>
    RangeCalendar(h, {
      props: { value: model.range, month: model.month, today: model.today, months: 2 },
      onEmit: {
        Picked: ({ end, start }) => Message.Picked({ start, end }),
        RequestedMonth: ({ month }) => Message.Moved({ month })
      },
      view: (rangeCalendar) =>
        RangeCalendarRoot(h, rangeCalendar).children(
          h.div.class("flex flex-wrap items-start gap-4").children(
            ...rangeCalendar.months.map((month, index) =>
              h.div.class("grid content-start gap-2").children(
                index === 0 ? RangeCalendarHeader(h, rangeCalendar, { month }) : CalendarHeading(h, rangeCalendar, { month }),
                RangeCalendarGrid(h, rangeCalendar, { month })
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "range-calendar-two-months" })
