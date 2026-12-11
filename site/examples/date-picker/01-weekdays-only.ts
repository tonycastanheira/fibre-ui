import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DatePicker } from "effect/ui/kit"
import { DatePickerCalendar, DatePickerControl, DatePickerInput, DatePickerPopup, DatePickerTrigger } from "#ui/date-picker"

export const meta = { title: "Weekdays only", about: "`unavailable` on `DatePickerCalendar` strikes the weekend through. The days stay focusable, so the arrow keys still pass over them." }

const Message = UiSchema.TaggedEnum({
  Picked: { date: Schema.NullOr(Schema.DateTimeUtc) },
  Opened: {},
  Closed: {},
  Moved: { month: Schema.DateTimeUtc }
})

const isWeekend = (date: DateTime.Utc) => [0, 6].includes(DateTime.getPartUtc(date, "weekDay"))

const Demo = Html.component({
  name: "ExampleDatePickerWeekdays",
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
      h.label.class("text-[13px] font-medium").attr("for", "date-picker-weekdays-input").children("Clinic visit"),
      DatePicker(h, {
        props: { value: model.date, open: model.open, month: model.month, today: model.today },
        onEmit: {
          Picked: ({ date }) => Message.Picked({ date }),
          RequestedOpen: () => Message.Opened(),
          RequestedClose: () => Message.Closed(),
          RequestedMonth: ({ month }) => Message.Moved({ month })
        },
        view: (datePicker) =>
          DatePickerControl(h).children(
            DatePickerInput(h, datePicker, { element: h.input.attr("id", "date-picker-weekdays-input") }),
            DatePickerTrigger(h, datePicker).attr("aria-label", "Choose the visit date"),
            DatePickerPopup(h, datePicker).attr("aria-label", "Clinic visit").children(
              DatePickerCalendar(h, datePicker, { unavailable: isWeekend })
            )
          )
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "date-picker-weekdays" })
