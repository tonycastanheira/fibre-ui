import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RangeCalendar } from "effect/ui/kit"
import { RangeCalendarGrid, RangeCalendarHeader, RangeCalendarRoot } from "#ui/range-calendar"

export const meta = { title: "Days already booked", about: "Days that can't start or end the range are passed as `unavailable`. They are struck through, and pressing one does nothing." }

const Message = UiSchema.TaggedEnum({
  Picked: { start: Schema.DateTimeUtc, end: Schema.DateTimeUtc },
  Moved: { month: Schema.DateTimeUtc }
})

const booked = new Set([10, 11, 12, 24, 25])

const Demo = Html.component({
  name: "ExampleRangeCalendarBooked",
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
      props: { value: model.range, month: model.month, today: model.today },
      onEmit: {
        Picked: ({ end, start }) => Message.Picked({ start, end }),
        RequestedMonth: ({ month }) => Message.Moved({ month })
      },
      view: (rangeCalendar) =>
        RangeCalendarRoot(h, rangeCalendar).children(
          RangeCalendarHeader(h, rangeCalendar),
          RangeCalendarGrid(h, rangeCalendar, { unavailable: (date) => booked.has(DateTime.getPartUtc(date, "day")) })
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "range-calendar-booked" })
