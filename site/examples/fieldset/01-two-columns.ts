import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, Fieldset } from "effect/ui/kit"
import { FieldLabel, FieldRoot } from "#ui/field"
import { FieldsetLegend, FieldsetRoot } from "#ui/fieldset"
import { Input } from "#ui/input"

export const meta = { title: "Fields side by side", about: "The fieldset is a grid: wrap short fields in a two-column row, and they stack again under one legend on a narrow screen." }

const Message = UiSchema.TaggedEnum({ Typed: { name: Schema.String, value: Schema.String } })

const Address = Html.component({
  name: "ExampleFieldsetTwoColumns",
  model: Schema.Record(Schema.String, Schema.String),
  message: Message
}).make({
  init: () => ({ street: "12 Harbour Road", town: "Portsmouth", postcode: "PO1 3AB" }),
  update: { Typed: ($, { name, value }) => $.set({ ...$.model, [name]: value }) },
  view: (h, model) => {
    const field = (name: string, label: string, autocomplete: string) =>
      Field(h, {
        key: `fieldset-two-columns-${name}`,
        view: (parts) =>
          FieldRoot(h, parts).children(
            FieldLabel(h, parts).children(label),
            Input(h, { element: parts.control(h.input), props: { value: model[name] ?? "" }, onUpdate: ({ value }) => Message.Typed({ name, value }) })
              .attrs({ name, autocomplete })
          )
      })
    return Fieldset(h, {
      view: (fieldset) =>
        FieldsetRoot(h, fieldset, { class: "max-w-md" }).children(
          FieldsetLegend(h, fieldset).children("Delivery address"),
          field("street", "Street", "address-line1"),
          h.div.class("grid gap-4 sm:grid-cols-2").children(field("town", "Town", "address-level2"), field("postcode", "Postcode", "postal-code"))
        )
    })
  }
})

export default <Msg>(h: Html.H<Msg>) => Address(h, { key: "fieldset-two-columns" })
