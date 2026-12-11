import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DateField, Field, TimeField, TimeOfDay } from "effect/ui/kit"
import { DateFieldInput } from "#ui/date-field"
import { FieldLabel, FieldRoot } from "#ui/field"
import { TimeFieldInput } from "#ui/time-field"

export const meta = { title: "Beside a date", about: "A date and a time of day are two values: draw a date field and a time field side by side, each with its own label." }

const Message = UiSchema.TaggedEnum({
  CommittedDate: { date: Schema.NullOr(Schema.DateTimeUtc) },
  CommittedTime: { time: Schema.NullOr(TimeOfDay) }
})

const Demo = Html.component({
  name: "ExampleTimeFieldWithDate",
  model: Schema.Struct({ date: Schema.NullOr(Schema.DateTimeUtc), time: Schema.NullOr(TimeOfDay) }),
  message: Message
}).make({
  init: () => ({ date: null, time: null }),
  update: {
    CommittedDate: ($, { date }) => $.evolve({ date }),
    CommittedTime: ($, { time }) => $.evolve({ time })
  },
  view: (h, model) =>
    h.div.class("flex flex-wrap items-end gap-3").children(
      Field(h, {
        key: "date",
        view: (field) =>
          DateField(h, {
            props: { value: model.date },
            onEmit: { Committed: ({ date }) => Message.CommittedDate({ date }) },
            view: (dateField) =>
              FieldRoot(h, field, { class: "w-fit" }).children(
                FieldLabel(h, field).children("Appointment date"),
                DateFieldInput(h, dateField, { element: field.control(h.input) })
              )
          })
      }),
      Field(h, {
        key: "time",
        view: (field) =>
          TimeField(h, {
            props: { value: model.time },
            onEmit: { Committed: ({ time }) => Message.CommittedTime({ time }) },
            view: (timeField) =>
              FieldRoot(h, field, { class: "w-fit" }).children(
                FieldLabel(h, field).children("Time"),
                TimeFieldInput(h, timeField, { element: field.control(h.input) })
              )
          })
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "time-field-with-date" })
