import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Calendar } from "effect/ui/kit"
import { CalendarGrid, CalendarHeading, CalendarNext, CalendarPrevious, CalendarRoot } from "#ui/calendar"

export const meta = { title: "Two months", about: "With `months: 2`, draw a `CalendarHeading` and a `CalendarGrid` for each month, and one pair of previous and next buttons." }

const Message = UiSchema.TaggedEnum({ Picked: { date: Schema.DateTimeUtc }, Moved: { month: Schema.DateTimeUtc } })

const Demo = Html.component({
  name: "ExampleCalendarTwoMonths",
  model: Schema.Struct({ date: Schema.NullOr(Schema.DateTimeUtc), month: Schema.DateTimeUtc, today: Schema.DateTimeUtc }),
  message: Message
}).make({
  init: () => {
    const today = DateTime.startOf(DateTime.nowUnsafe(), "day")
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
          h.div.class("flex justify-end gap-0.5").children(CalendarPrevious(h, calendar), CalendarNext(h, calendar)),
          h.div.class("flex flex-wrap gap-4").children(
            ...calendar.months.map((month) =>
              h.div.class("grid gap-2").children(CalendarHeading(h, calendar, { month }), CalendarGrid(h, calendar, { month }))
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "calendar-two-months" })
