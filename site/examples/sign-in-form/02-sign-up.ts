import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { SignInForm } from "#ui/sign-in-form"

export const meta = { title: "Sign up", about: "`mode: \"sign-up\"` changes the words and asks a password manager for a new password. The footer links back to sign in; pressing Create account shows it sending." }

const Msg = UiSchema.TaggedEnum({ Email: { value: Schema.String }, Password: { value: Schema.String }, Toggled: {}, Submitted: {} })

const Demo = Html.component({
  name: "ExampleSignInFormSignUp",
  model: Schema.Struct({ email: Schema.String, password: Schema.String, passwordVisible: Schema.Boolean, sending: Schema.Boolean }),
  message: Msg
}).make({
  init: () => ({ email: "", password: "", passwordVisible: false, sending: false }),
  update: {
    Email: ($, { value }) => ({ ...$.model, email: value }),
    Password: ($, { value }) => ({ ...$.model, password: value }),
    Toggled: ($) => ({ ...$.model, passwordVisible: !$.model.passwordVisible }),
    Submitted: ($) => ({ ...$.model, sending: true })
  },
  view: (h, model) =>
    SignInForm(h, {
      id: "example-sign-up",
      mode: "sign-up",
      level: 2,
      model,
      description: "Free for 30 days. No card needed.",
      footer: ["Have an account? ", h.a.class("text-brand underline underline-offset-4").attr("href", "#sign-in").children("Sign in")],
      onEmail: (value) => Msg.Email({ value }),
      onPassword: (value) => Msg.Password({ value }),
      onTogglePassword: () => Msg.Toggled(),
      onSubmit: () => Msg.Submitted()
    })
})

export default <M>(h: Html.H<M>) => Demo(h, { key: "sign-in-form-sign-up" })
