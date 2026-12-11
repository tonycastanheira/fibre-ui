import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DateField, Field } from "effect/ui/kit"
import { DateFieldInput } from "#ui/date-field"
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "#ui/field"

export const meta = { title: "With a hint and an error", about: "A `Field` gives the input its label, a hint and an error. Here a date in the future is rejected with a reason in words." }

const Message = UiSchema.TaggedEnum({ Committed: { date: Schema.NullOr(Schema.DateTimeUtc) } })

const Demo = Html.component({
  name: "ExampleDateFieldHintAndError",
  model: Schema.Struct({ date: Schema.NullOr(Schema.DateTimeUtc) }),
  message: Message
}).make({
  init: () => ({ date: null }),
  update: { Committed: ($, { date }) => $.evolve({ date }) },
  view: (h, model) => {
    // The field gives a midnight-UTC day, so compare it with today's local day, not the time now.
    const today = DateTime.removeTime(DateTime.setZone(DateTime.nowUnsafe(), DateTime.zoneMakeLocal()))
    const future = model.date !== null && DateTime.isGreaterThan(model.date, today)
    return Field(h, {
      props: { invalid: future, described: true },
      view: (field) =>
        DateField(h, {
          props: { value: model.date },
          onEmit: { Committed: ({ date }) => Message.Committed({ date }) },
          view: (dateField) =>
            FieldRoot(h, field, { class: "w-fit" }).children(
              FieldLabel(h, field).children("Date of birth"),
              DateFieldInput(h, dateField, { element: field.control(h.input) }),
              FieldDescription(h, field).children("As it appears on the patient's record."),
              FieldError(h, field)?.children("A date of birth can't be in the future.")
            )
        })
    })
  }
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "date-field-hint-and-error" })
