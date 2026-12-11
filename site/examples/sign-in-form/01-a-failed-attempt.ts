import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { SignInForm } from "#ui/sign-in-form"

export const meta = { title: "A failed attempt", about: "Set `error` and it shows as an alert above the fields and marks both invalid. Never say which of the two was wrong. Submitting clears it while sending, so the alert is said again when it comes back." }

const Msg = UiSchema.TaggedEnum({ Email: { value: Schema.String }, Password: { value: Schema.String }, Toggled: {}, Submitted: {}, Refused: {} })

const refusal = "That email and password don't match. Check both and try again."

// Stands in for the server, which takes a moment and refuses.
const SignIn = Command.make("example/sign-in-refused", { args: {} }, () => Effect.sleep("600 millis").pipe(Effect.as(Msg.Refused())))

const Demo = Html.component({
  name: "ExampleSignInFormFailed",
  model: Schema.Struct({ email: Schema.String, password: Schema.String, passwordVisible: Schema.Boolean, sending: Schema.Boolean, error: Schema.optionalKey(Schema.String) }),
  message: Msg
}).make({
  init: () => ({ email: "sam@example.com", password: "", passwordVisible: false, sending: false, error: refusal }),
  update: {
    Email: ($, { value }) => ({ ...$.model, email: value }),
    Password: ($, { value }) => ({ ...$.model, password: value }),
    Toggled: ($) => ({ ...$.model, passwordVisible: !$.model.passwordVisible }),
    // Clear the error and the shown password while sending, so a new alert is said when the reply comes.
    Submitted: ($) => $.set({ email: $.model.email, password: $.model.password, passwordVisible: false, sending: true }).run(SignIn.make({})),
    Refused: ($) => ({ ...$.model, sending: false, error: refusal })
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
