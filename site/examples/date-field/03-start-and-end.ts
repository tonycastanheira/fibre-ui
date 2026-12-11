import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DateField, Field } from "effect/ui/kit"
import { DateFieldInput } from "#ui/date-field"
import { FieldError, FieldLabel, FieldRoot } from "#ui/field"

export const meta = { title: "A start and an end", about: "Two fields in a row for a span people already know, checked against each other: the end can't come before the start." }

const Message = UiSchema.TaggedEnum({
  CommittedStart: { date: Schema.NullOr(Schema.DateTimeUtc) },
  CommittedEnd: { date: Schema.NullOr(Schema.DateTimeUtc) }
})

const Demo = Html.component({
  name: "ExampleDateFieldStartAndEnd",
  model: Schema.Struct({ start: Schema.NullOr(Schema.DateTimeUtc), end: Schema.NullOr(Schema.DateTimeUtc) }),
  message: Message
}).make({
  init: () => ({ start: null, end: null }),
  update: {
    CommittedStart: ($, { date }) => $.evolve({ start: date }),
    CommittedEnd: ($, { date }) => $.evolve({ end: date })
  },
  view: (h, model) => {
    const backwards = model.start !== null && model.end !== null && DateTime.isLessThan(model.end, model.start)
    return h.div.class("flex flex-wrap items-start gap-4").children(
      Field(h, {
        key: "start",
        view: (field) =>
          DateField(h, {
            props: { value: model.start },
            onEmit: { Committed: ({ date }) => Message.CommittedStart({ date }) },
            view: (dateField) =>
              FieldRoot(h, field, { class: "w-fit" }).children(
                FieldLabel(h, field).children("Contract starts"),
                DateFieldInput(h, dateField, { element: field.control(h.input) })
              )
          })
      }),
      Field(h, {
        key: "end",
        props: { invalid: backwards },
        view: (field) =>
          DateField(h, {
            props: { value: model.end },
            onEmit: { Committed: ({ date }) => Message.CommittedEnd({ date }) },
            view: (dateField) =>
              FieldRoot(h, field, { class: "w-fit" }).children(
                FieldLabel(h, field).children("Contract ends"),
                DateFieldInput(h, dateField, { element: field.control(h.input) }),
                FieldError(h, field)?.children("The end comes after the start.")
              )
          })
      })
    )
  }
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "date-field-start-and-end" })
