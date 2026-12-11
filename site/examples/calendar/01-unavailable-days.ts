import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Calendar } from "effect/ui/kit"
import { CalendarGrid, CalendarHeader, CalendarRoot } from "#ui/calendar"

export const meta = { title: "Unavailable days", about: "Weekends are shown but can't be picked: `unavailable` strikes them through and keeps them focusable, so the arrow keys still stop on them." }

const Message = UiSchema.TaggedEnum({ Picked: { date: Schema.DateTimeUtc }, Moved: { month: Schema.DateTimeUtc } })

const isWeekend = (date: DateTime.Utc) => [0, 6].includes(DateTime.getPartUtc(date, "weekDay"))

const Demo = Html.component({
  name: "ExampleCalendarUnavailable",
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
      props: { value: model.date, month: model.month, today: model.today },
      onEmit: {
        Picked: ({ date }) => Message.Picked({ date }),
        RequestedMonth: ({ month }) => Message.Moved({ month })
      },
      view: (calendar) =>
        CalendarRoot(h, calendar).children(
          CalendarHeader(h, calendar),
          CalendarGrid(h, calendar, { unavailable: isWeekend })
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "calendar-unavailable" })
