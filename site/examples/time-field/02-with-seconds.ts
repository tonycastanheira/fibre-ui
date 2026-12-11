import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, TimeField, TimeOfDay } from "effect/ui/kit"
import { FieldLabel, FieldRoot } from "#ui/field"
import { TimeFieldInput } from "#ui/time-field"

export const meta = { title: "With seconds", about: "`seconds: true` shows and accepts seconds, for a time that has to be exact, such as when a dose was given." }

const Message = UiSchema.TaggedEnum({ Committed: { time: Schema.NullOr(TimeOfDay) } })

const Demo = Html.component({
  name: "ExampleTimeFieldSeconds",
  model: Schema.Struct({ time: Schema.NullOr(TimeOfDay) }),
  message: Message
}).make({
  init: () => ({ time: TimeOfDay.make("14:05:30") }),
  update: { Committed: ($, { time }) => $.evolve({ time }) },
  view: (h, model) =>
    Field(h, {
      view: (field) =>
        TimeField(h, {
          props: { value: model.time, hourCycle: "h23", seconds: true },
          onEmit: { Committed: ({ time }) => Message.Committed({ time }) },
          view: (timeField) =>
            FieldRoot(h, field, { class: "w-fit" }).children(
              FieldLabel(h, field).children("Dose given at"),
              TimeFieldInput(h, timeField, { element: field.control(h.input) })
            )
        })
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "time-field-seconds" })
