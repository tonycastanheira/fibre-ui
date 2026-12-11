import { Field, Form } from "effect/ui/kit"
import { Button } from "#ui/button"
import { FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { FormActions, FormRoot, FormStatus } from "#ui/form"
import { Input } from "#ui/input"
import { playground } from "../playground.ts"

export default playground({
  name: "form",
  controls: [
    { kind: "toggle", name: "invalid", label: "Show the error", initial: false },
    { kind: "text", name: "status", label: "Status", initial: "Invite sent." },
    { kind: "text", name: "submit", label: "Submit label", initial: "Send invite" }
  ],
  render: (h, values) =>
    Form(h, {
      key: "playground-form-preview",
      view: (form) =>
        FormRoot(h, form).children(
          Field(h, {
            key: "playground-form-email",
            props: { invalid: values.on("invalid") },
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children("Email"),
                Input(h, { element: field.control(h.input), props: { value: values.on("invalid") ? "sam@" : "sam@example.com" } })
                  .attrs({ name: "email", type: "email" }),
                FieldError(h, field)?.children("Enter an email like name@example.com.")
              )
          }),
          FormActions(h).children(
            Button(h, { props: { type: "submit" } }).children(values.text("submit")),
            FormStatus(h).children(values.on("invalid") ? "" : values.text("status"))
          )
        )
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
