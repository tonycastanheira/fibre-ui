import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, NumberField } from "effect/ui/kit"
import { FieldLabel } from "#ui/field"
import {
  NumberFieldGroup,
  NumberFieldInput,
  NumberFieldRoot,
  NumberFieldScrubArea,
  NumberFieldScrubAreaCursor,
  NumberFieldScrubIcon
} from "#ui/number-field"

export const meta = { title: "Drag the label", about: "`NumberFieldScrubArea` around the label changes the value as the pointer drags across it. The input and arrow keys still work." }

const Message = UiSchema.TaggedEnum({ Updated: { value: Schema.NullOr(Schema.Number) } })

const Demo = Html.component({ name: "ExampleNumberFieldScrub", model: Schema.Struct({ opacity: Schema.NullOr(Schema.Number) }), message: Message }).make({
  init: () => ({ opacity: 0.8 }),
  update: { Updated: (_, { value }) => ({ opacity: value }) },
  view: (h, model) =>
    Field(h, {
      view: (field) =>
        NumberField(h, {
          props: { value: model.opacity, min: 0, max: 1, step: 0.01, locale: "en-GB", format: { style: "percent" } },
          onEmit: { Updated: ({ value }) => Message.Updated({ value }), Committed: () => undefined },
          view: (numberField) =>
            NumberFieldRoot(h, numberField, { element: field.root(h.div) }).children(
              NumberFieldScrubArea(h, numberField).children(
                FieldLabel(h, field).children("Opacity"),
                NumberFieldScrubIcon(h, { class: "text-muted-foreground" }),
                NumberFieldScrubAreaCursor(h, numberField)
              ),
              NumberFieldGroup(h, numberField).children(NumberFieldInput(h, numberField, { element: field.control(h.input) }))
            )
        })
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "number-field-scrub" })
