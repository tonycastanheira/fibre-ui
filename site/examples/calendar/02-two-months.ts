import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Calendar } from "effect/ui/kit"
import { CalendarGrid, CalendarHeader, CalendarHeading, CalendarRoot } from "#ui/calendar"

export const meta = { title: "Two months", about: "With `months: 2`, draw a `CalendarGrid` for each month, under a `CalendarHeader` for the first and a `CalendarHeading` for the second, so the one pair of previous and next buttons stays beside the first month when they wrap." }

const Message = UiSchema.TaggedEnum({ Picked: { date: Schema.DateTimeUtc }, Moved: { month: Schema.DateTimeUtc } })

const Demo = Html.component({
  name: "ExampleCalendarTwoMonths",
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
      props: { value: model.date, month: model.month, today: model.today, months: 2 },
      onEmit: {
        Picked: ({ date }) => Message.Picked({ date }),
        RequestedMonth: ({ month }) => Message.Moved({ month })
      },
      view: (calendar) =>
        CalendarRoot(h, calendar).children(
          h.div.class("flex flex-wrap items-start gap-4").children(
            ...calendar.months.map((month, index) =>
              h.div.class("grid content-start gap-2").children(
                index === 0 ? CalendarHeader(h, calendar, { month }) : CalendarHeading(h, calendar, { month }),
                CalendarGrid(h, calendar, { month })
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "calendar-two-months" })
