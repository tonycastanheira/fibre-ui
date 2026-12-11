import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DatePicker } from "effect/ui/kit"
import type { DateFieldSize } from "#ui/date-field"
import { DatePickerCalendar, DatePickerControl, DatePickerInput, DatePickerPopup, DatePickerTrigger } from "#ui/date-picker"
import { options, playground } from "../playground.ts"

const sizes: ReadonlyArray<DateFieldSize> = ["sm", "default", "lg"]

const Message = UiSchema.TaggedEnum({
  Picked: { date: Schema.NullOr(Schema.DateTimeUtc) },
  Opened: {},
  Closed: {},
  Moved: { month: Schema.DateTimeUtc }
})

const Demo = Html.component({
  name: "PlaygroundDatePicker",
  props: Schema.Struct({
    size: Schema.Literals(["sm", "default", "lg"]),
    months: Schema.Number,
    label: Schema.String,
    readOnly: Schema.Boolean,
    disabled: Schema.Boolean
  }),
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
      h.label.class("text-[13px] font-medium").attr("for", "playground-date-picker-input").children(h.props.label),
      DatePicker(h, {
        props: {
          value: model.date,
          open: model.open,
          month: model.month,
          today: model.today,
          months: h.props.months,
          readOnly: h.props.readOnly,
          disabled: h.props.disabled
        },
        onEmit: {
          Picked: ({ date }) => Message.Picked({ date }),
          RequestedOpen: () => Message.Opened(),
          RequestedClose: () => Message.Closed(),
          RequestedMonth: ({ month }) => Message.Moved({ month })
        },
        view: (datePicker) =>
          DatePickerControl(h).children(
            DatePickerInput(h, datePicker, { size: h.props.size, element: h.input.attr("id", "playground-date-picker-input") }),
            DatePickerTrigger(h, datePicker).attr("aria-label", `Choose a date: ${h.props.label}`),
            DatePickerPopup(h, datePicker).attr("aria-label", h.props.label).children(DatePickerCalendar(h, datePicker))
          )
      })
    )
})

export default playground({
  name: "date-picker",
  controls: [
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "choice", name: "months", label: "Months", options: ["1", "2"], initial: "1" },
    { kind: "toggle", name: "readOnly", label: "Read-only", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "label", label: "Label", initial: "Appointment" }
  ],
  render: (h, values) =>
    Demo(h, {
      key: "playground-date-picker",
      props: {
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        months: values.text("months") === "2" ? 2 : 1,
        label: values.text("label"),
        readOnly: values.on("readOnly"),
        disabled: values.on("disabled")
      }
    }),
  code: (values) => {
    const props = options({
      months: values.text("months") === "2" ? 2 : undefined,
      readOnly: values.on("readOnly"),
      disabled: values.on("disabled")
    })
    const size = values.text("size") === "default" ? "" : `size: ${JSON.stringify(values.text("size"))}, `
    const label = JSON.stringify(values.text("label"))
    return `h.label.attr("for", "appointment").children(${label}),
DatePicker(h, {
  props: { value: model.date, open: model.open, month: model.month, today: model.today${props === "" ? "" : `, ${props.slice(2, -2)}`} },
  onEmit: {
    Picked: ({ date }) => Msg.Picked({ date }),
    RequestedOpen: () => Msg.Opened(),
    RequestedClose: () => Msg.Closed(),
    RequestedMonth: ({ month }) => Msg.Moved({ month })
  },
  view: (datePicker) =>
    DatePickerControl(h).children(
      DatePickerInput(h, datePicker, { ${size}element: h.input.attr("id", "appointment") }),
      DatePickerTrigger(h, datePicker).attr("aria-label", ${JSON.stringify(`Choose a date: ${values.text("label")}`)}),
      DatePickerPopup(h, datePicker).attr("aria-label", ${label}).children(DatePickerCalendar(h, datePicker))
    )
})`
  }
})
