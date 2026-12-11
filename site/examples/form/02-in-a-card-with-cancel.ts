import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, Form } from "effect/ui/kit"
import { Button } from "#ui/button"
import { FieldLabel, FieldRoot } from "#ui/field"
import { FormActions, FormRoot, FormStatus } from "#ui/form"
import { Input } from "#ui/input"

export const meta = { title: "Save and cancel", about: "A second action in `FormActions` is a `type=\"button\"`, so only Save submits. `FormStatus` says what happened without moving focus." }

const saved = "Cedar ward"

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String }, Submitted: {}, Cancelled: {} })

const Rename = Html.component({
  name: "ExampleFormSaveCancel",
  model: Schema.Struct({ name: Schema.String, status: Schema.String }),
  message: Message
}).make({
  init: () => ({ name: saved, status: "" }),
  update: {
    Typed: ($, { value }) => $.evolve({ name: value, status: "" }),
    Submitted: ($) => $.evolve({ status: "Saved." }),
    Cancelled: ($) => $.evolve({ name: saved, status: "Changes discarded." })
  },
  view: (h, model) =>
    Form(h, {
      onEmit: () => Message.Submitted(),
      view: (form) =>
        FormRoot(h, form, { class: "rounded-md border bg-card p-5" }).children(
          Field(h, {
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children("Ward name"),
                Input(h, { element: field.control(h.input), props: { value: model.name }, onUpdate: ({ value }) => Message.Typed({ value }) })
              )
          }),
          FormActions(h).children(
            Button(h, { props: { type: "submit" } }).children("Save"),
            Button(h, { variant: "ghost" }).on("click", Message.Cancelled()).children("Cancel"),
            FormStatus(h).children(model.status)
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Rename(h, { key: "form-save-and-cancel" })
