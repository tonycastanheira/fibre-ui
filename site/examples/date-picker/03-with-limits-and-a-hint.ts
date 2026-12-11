import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DatePicker } from "effect/ui/kit"
import { DatePickerCalendar, DatePickerControl, DatePickerInput, DatePickerPopup, DatePickerTrigger } from "#ui/date-picker"

export const meta = { title: "With limits and a hint", about: "`min` and `max` keep the date within the next 90 days, for typing and the calendar alike. The hint says so, linked with `aria-describedby`." }

const Message = UiSchema.TaggedEnum({
  Picked: { date: Schema.NullOr(Schema.DateTimeUtc) },
  Opened: {},
  Closed: {},
  Moved: { month: Schema.DateTimeUtc }
})

const Demo = Html.component({
  name: "ExampleDatePickerLimits",
  model: Schema.Struct({
    date: Schema.NullOr(Schema.DateTimeUtc),
    month: Schema.DateTimeUtc,
    today: Schema.DateTimeUtc,
    open: Schema.Boolean
  }),
  message: Message
}).make({
  init: () => {
    const today = DateTime.removeTime(DateTime.setZone(DateTime.nowUnsafe(), DateTime.zoneMakeLocal()))
    return { date: null, month: DateTime.startOf(today, "month"), today, open: false }
  },
  update: {
    Picked: ($, { date }) => $.evolve({ date }),
    Opened: ($) => $.evolve({ open: true }),
    Closed: ($) => $.evolve({ open: false }),
    Moved: ($, { month }) => $.evolve({ month })
  },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-1.5").children(
      h.label.class("text-[13px] font-medium").attr("for", "date-picker-limits-input").children("Follow-up review"),
      DatePicker(h, {
        props: {
          value: model.date,
          open: model.open,
          month: model.month,
          today: model.today,
          min: model.today,
          max: DateTime.add(model.today, { days: 90 })
        },
        onEmit: {
          Picked: ({ date }) => Message.Picked({ date }),
          RequestedOpen: () => Message.Opened(),
          RequestedClose: () => Message.Closed(),
          RequestedMonth: ({ month }) => Message.Moved({ month })
        },
        view: (datePicker) =>
          DatePickerControl(h).children(
            DatePickerInput(h, datePicker, {
              element: h.input.attrs({ id: "date-picker-limits-input", "aria-describedby": "date-picker-limits-hint" })
            }),
            DatePickerTrigger(h, datePicker).attr("aria-label", "Choose the review date"),
            DatePickerPopup(h, datePicker).attr("aria-label", "Follow-up review").children(DatePickerCalendar(h, datePicker))
          )
      }),
      h.p.attr("id", "date-picker-limits-hint").class("m-0 text-xs text-muted-foreground").children("Within the next 90 days.")
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "date-picker-limits" })
