import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RangeCalendar } from "effect/ui/kit"
import { Button } from "#ui/button"
import { RangeCalendarGrid, RangeCalendarHeader, RangeCalendarRoot } from "#ui/range-calendar"

export const meta = { title: "With a summary and a clear button", about: "Say the chosen range in words beside the calendar, and let people start over by setting `value` back to `null`." }

const Message = UiSchema.TaggedEnum({
  Picked: { start: Schema.DateTimeUtc, end: Schema.DateTimeUtc },
  Moved: { month: Schema.DateTimeUtc },
  Cleared: {}
})

const long = (date: DateTime.Utc) => DateTime.formatUtc(date, { day: "numeric", month: "long" })

const Demo = Html.component({
  name: "ExampleRangeCalendarSummary",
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
    Moved: ($, { month }) => $.evolve({ month }),
    Cleared: ($) => $.evolve({ range: null })
  },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-3").children(
      RangeCalendar(h, {
        props: { value: model.range, month: model.month, today: model.today, min: model.today },
        onEmit: {
          Picked: ({ end, start }) => Message.Picked({ start, end }),
          RequestedMonth: ({ month }) => Message.Moved({ month })
        },
        view: (rangeCalendar) =>
          RangeCalendarRoot(h, rangeCalendar).children(RangeCalendarHeader(h, rangeCalendar), RangeCalendarGrid(h, rangeCalendar))
      }),
      h.div.class("flex items-center gap-3 text-[13px] text-muted-foreground").children(
        h.p.class("m-0").attr("aria-live", "polite").children(
          model.range === null ? "Choose the first day of leave, then the last." : `Leave from ${long(model.range.start)} to ${long(model.range.end)}.`
        ),
        model.range === null ? null : Button(h, { variant: "outline", size: "sm", onPress: Message.Cleared() }).children("Clear")
      )
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "range-calendar-summary" })
