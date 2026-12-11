import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, NumberField } from "effect/ui/kit"
import { FieldDescription, FieldLabel } from "#ui/field"
import { NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput, NumberFieldRoot } from "#ui/number-field"

export const meta = { title: "Currency", about: "`format` takes `Intl.NumberFormat` options, so the input shows £12.50 while the model keeps the plain number 12.5." }

const Message = UiSchema.TaggedEnum({ Updated: { value: Schema.NullOr(Schema.Number) } })

const Demo = Html.component({ name: "ExampleNumberFieldCurrency", model: Schema.Struct({ fee: Schema.NullOr(Schema.Number) }), message: Message }).make({
  init: () => ({ fee: 12.5 }),
  update: { Updated: (_, { value }) => ({ fee: value }) },
  view: (h, model) =>
    Field(h, {
      props: { described: true },
      view: (field) =>
        NumberField(h, {
          props: { value: model.fee, min: 0, step: 0.5, locale: "en-GB", format: { style: "currency", currency: "GBP" } },
          onEmit: { Updated: ({ value }) => Message.Updated({ value }), Committed: () => undefined },
          view: (numberField) =>
            NumberFieldRoot(h, numberField, { element: field.root(h.div) }).children(
              FieldLabel(h, field).children("Session fee"),
              NumberFieldGroup(h, numberField).children(
                NumberFieldDecrement(h, numberField),
                NumberFieldInput(h, numberField, { element: field.control(h.input) }),
                NumberFieldIncrement(h, numberField)
              ),
              FieldDescription(h, field).children("In steps of 50p.")
            )
        })
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "number-field-currency" })
