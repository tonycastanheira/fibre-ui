import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DatePicker } from "effect/ui/kit"
import { DatePickerCalendar, DatePickerControl, DatePickerInput, DatePickerPopup, DatePickerTrigger } from "#ui/date-picker"

export const meta = { title: "Two months in the popup", about: "With `months: 2`, `DatePickerCalendar` lays the months side by side under one pair of previous and next buttons." }

const Message = UiSchema.TaggedEnum({
  Picked: { date: Schema.NullOr(Schema.DateTimeUtc) },
  Opened: {},
  Closed: {},
  Moved: { month: Schema.DateTimeUtc }
})

const Demo = Html.component({
  name: "ExampleDatePickerTwoMonths",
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
      h.label.class("text-[13px] font-medium").attr("for", "date-picker-two-months-input").children("Invoice due"),
      DatePicker(h, {
        props: { value: model.date, open: model.open, month: model.month, today: model.today, months: 2 },
        onEmit: {
          Picked: ({ date }) => Message.Picked({ date }),
          RequestedOpen: () => Message.Opened(),
          RequestedClose: () => Message.Closed(),
          RequestedMonth: ({ month }) => Message.Moved({ month })
        },
        view: (datePicker) =>
          DatePickerControl(h).children(
            DatePickerInput(h, datePicker, { element: h.input.attr("id", "date-picker-two-months-input") }),
            DatePickerTrigger(h, datePicker).attr("aria-label", "Choose the due date"),
            DatePickerPopup(h, datePicker).attr("aria-label", "Invoice due").children(DatePickerCalendar(h, datePicker))
          )
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "date-picker-two-months" })
