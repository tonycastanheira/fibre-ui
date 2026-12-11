import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Calendar } from "effect/ui/kit"
import { CalendarGrid, CalendarHeader, CalendarRoot } from "#ui/calendar"

export const meta = { title: "A booking window", about: "`min` and `max` limit the days that exist at all, here today to four weeks ahead. Days outside are disabled and skipped by the keyboard." }

const Message = UiSchema.TaggedEnum({ Picked: { date: Schema.DateTimeUtc }, Moved: { month: Schema.DateTimeUtc } })

const Demo = Html.component({
  name: "ExampleCalendarBookingWindow",
  model: Schema.Struct({ date: Schema.NullOr(Schema.DateTimeUtc), month: Schema.DateTimeUtc, today: Schema.DateTimeUtc }),
  message: Message
}).make({
  init: () => {
    const today = DateTime.removeTime(DateTime.setZone(DateTime.nowUnsafe(), DateTime.zoneMakeLocal()))
    return { date: null, month: DateTime.startOf(today, "month"), today }
  },
  update: {
    Picked: ($, { date }) => $.evolve({ date }),
    Moved: ($, { month }) => $.evolve({ month })
  },
  view: (h, model) =>
    Calendar(h, {
      props: {
        value: model.date,
        month: model.month,
        today: model.today,
        min: model.today,
        max: DateTime.add(model.today, { weeks: 4 })
      },
      onEmit: {
        Picked: ({ date }) => Message.Picked({ date }),
        RequestedMonth: ({ month }) => Message.Moved({ month })
      },
      view: (calendar) => CalendarRoot(h, calendar).children(CalendarHeader(h, calendar), CalendarGrid(h, calendar))
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "calendar-booking-window" })
