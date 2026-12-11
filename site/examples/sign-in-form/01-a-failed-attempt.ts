import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { SignInForm } from "#ui/sign-in-form"

export const meta = { title: "A failed attempt", about: "Set `error` and it shows as an alert above the fields and marks both invalid. Never say which of the two was wrong." }

const Msg = UiSchema.TaggedEnum({ Email: { value: Schema.String }, Password: { value: Schema.String }, Toggled: {}, Submitted: {} })

const Demo = Html.component({
  name: "ExampleSignInFormFailed",
  model: Schema.Struct({ email: Schema.String, password: Schema.String, passwordVisible: Schema.Boolean, sending: Schema.Boolean, error: Schema.optionalKey(Schema.String) }),
  message: Msg
}).make({
  init: () => ({ email: "sam@example.com", password: "", passwordVisible: false, sending: false, error: "That email and password don't match. Check both and try again." }),
  update: {
    Email: ($, { value }) => ({ ...$.model, email: value }),
    Password: ($, { value }) => ({ ...$.model, password: value }),
    Toggled: ($) => ({ ...$.model, passwordVisible: !$.model.passwordVisible }),
    Submitted: ($) => ({ ...$.model, error: "That email and password don't match. Check both and try again." })
  },
  view: (h, model) =>
    SignInForm(h, {
      id: "example-sign-in-failed",
      title: "Sign in to the rota",
      level: 2,
      model,
      forgotHref: "#forgot",
      onEmail: (value) => Msg.Email({ value }),
      onPassword: (value) => Msg.Password({ value }),
      onTogglePassword: () => Msg.Toggled(),
      onSubmit: () => Msg.Submitted()
    })
})

export default <M>(h: Html.H<M>) => Demo(h, { key: "sign-in-form-failed" })
