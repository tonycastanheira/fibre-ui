import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, Form } from "effect/ui/kit"
import { Button } from "#ui/button"
import { FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { FormActions, FormRoot, FormStatus } from "#ui/form"
import { Input } from "#ui/input"
import { playground } from "../playground.ts"

const validEmail = (email: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String }, Submitted: {} })

// The preview is a working form, as the code says: typing clears the status,
// and a submit checks the email, then shows the error or the status. "Show
// the error" starts it as after a failed submit.
const Demo = Html.component({
  name: "PlaygroundForm",
  props: Schema.Struct({ invalid: Schema.Boolean, status: Schema.String, submit: Schema.String }),
  model: Schema.Struct({ email: Schema.String, tried: Schema.Boolean, sent: Schema.Boolean }),
  message: Message
}).make({
  init: ($) => $.props.invalid ? { email: "sam@", tried: true, sent: false } : { email: "sam@example.com", tried: false, sent: true },
  update: {
    Typed: ($, { value }) => $.evolve({ email: value, sent: false }),
    Submitted: ($) => $.evolve({ tried: true, sent: validEmail($.model.email) })
  },
  view: (h, model) =>
    Form(h, {
      onEmit: () => Message.Submitted(),
      view: (form) =>
        FormRoot(h, form).children(
          Field(h, {
            props: { invalid: model.tried && !validEmail(model.email) },
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children("Email"),
                Input(h, { element: field.control(h.input), props: { value: model.email }, onUpdate: ({ value }) => Message.Typed({ value }) })
                  .attrs({ name: "email", type: "email" }),
                FieldError(h, field)?.children("Enter an email like name@example.com.")
              )
          }),
          FormActions(h).children(
            Button(h, { props: { type: "submit" } }).children(h.props.submit),
            FormStatus(h).children(model.sent ? h.props.status : "")
          )
        )
    })
})

export default playground({
  name: "form",
  controls: [
    { kind: "toggle", name: "invalid", label: "Show the error", initial: false },
    { kind: "text", name: "status", label: "Status", initial: "Invite sent." },
    { kind: "text", name: "submit", label: "Submit label", initial: "Send invite" }
  ],
  render: (h, values) =>
    Demo(h, {
      // A new key when "Show the error" changes starts the form over.
      key: `playground-form-${values.on("invalid")}`,
      props: { invalid: values.on("invalid"), status: values.text("status"), submit: values.text("submit") }
    }),
  code: (values) =>
    `Form(h, {
  onEmit: () => Msg.Submitted(),
  view: (form) =>
    FormRoot(h, form).children(
      Field(h, {
        props: { invalid: model.tried && !validEmail(model.email) },
        view: (field) =>
          FieldRoot(h, field).children(
            FieldLabel(h, field).children("Email"),
            Input(h, {
              element: field.control(h.input),
              props: { value: model.email },
              onUpdate: ({ value }) => Msg.EmailTyped({ value })
            }).attrs({ name: "email", type: "email" }),
            FieldError(h, field)?.children("Enter an email like name@example.com.")
          )
      }),
      FormActions(h).children(
        Button(h, { props: { type: "submit" } }).children(${JSON.stringify(values.text("submit"))}),
        FormStatus(h).children(model.sent ? ${JSON.stringify(values.text("status"))} : "")
      )
    )
})`
})
