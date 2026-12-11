import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, NumberField } from "effect/ui/kit"
import { FieldLabel } from "#ui/field"
import { NumberFieldGroup, NumberFieldInput, NumberFieldRoot, NumberFieldSteppers } from "#ui/number-field"

export const meta = { title: "Stacked steppers", about: "`variant: \"stacked\"` with `NumberFieldSteppers`: a compact control for desktop toolbars. Keep the default buttons on touch screens." }

const Message = UiSchema.TaggedEnum({ Updated: { value: Schema.NullOr(Schema.Number) } })

const Demo = Html.component({ name: "ExampleNumberFieldStacked", model: Schema.Struct({ copies: Schema.NullOr(Schema.Number) }), message: Message }).make({
  init: () => ({ copies: 2 }),
  update: { Updated: (_, { value }) => ({ copies: value }) },
  view: (h, model) =>
    Field(h, {
      view: (field) =>
        NumberField(h, {
          props: { value: model.copies, min: 1, max: 99, locale: "en-GB" },
          onEmit: { Updated: ({ value }) => Message.Updated({ value }), Committed: () => undefined },
          view: (numberField) =>
            NumberFieldRoot(h, numberField, { element: field.root(h.div) }).children(
              FieldLabel(h, field).children("Copies"),
              NumberFieldGroup(h, numberField, { variant: "stacked" }).children(
                NumberFieldInput(h, numberField, { element: field.control(h.input), class: "w-16" }),
                NumberFieldSteppers(h, numberField)
              )
            )
        })
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "number-field-stacked" })
