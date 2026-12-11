import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, TimeField, TimeOfDay } from "effect/ui/kit"
import { FieldDescription, FieldLabel, FieldRoot } from "#ui/field"
import { TimeFieldInput } from "#ui/time-field"

export const meta = { title: "A 12-hour clock", about: "`hourCycle: \"h12\"` shows the time with am or pm whatever the locale. The value it commits is still a 24-hour `TimeOfDay`, such as `21:00`." }

const Message = UiSchema.TaggedEnum({ Committed: { time: Schema.NullOr(TimeOfDay) } })

const Demo = Html.component({
  name: "ExampleTimeFieldTwelveHour",
  model: Schema.Struct({ time: Schema.NullOr(TimeOfDay) }),
  message: Message
}).make({
  init: () => ({ time: TimeOfDay.make("09:00") }),
  update: { Committed: ($, { time }) => $.evolve({ time }) },
  view: (h, model) =>
    Field(h, {
      props: { described: true },
      view: (field) =>
        TimeField(h, {
          props: { value: model.time, hourCycle: "h12" },
          onEmit: { Committed: ({ time }) => Message.Committed({ time }) },
          view: (timeField) =>
            FieldRoot(h, field, { class: "w-fit" }).children(
              FieldLabel(h, field).children("Daily reminder"),
              TimeFieldInput(h, timeField, { element: field.control(h.input) }),
              FieldDescription(h, field).children("Sent in your own time zone.")
            )
        })
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "time-field-twelve-hour" })
