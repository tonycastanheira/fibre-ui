import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { NewsletterForm, type NewsletterState } from "#ui/newsletter-form"

export const meta = { title: "When it fails", about: "A `Failed` state is said at once and ties its message to the field. Try sending it empty, then with an address." }

const Msg = UiSchema.TaggedEnum({ Typed: { value: Schema.String }, Submitted: {} })

const Demo = Html.component({
  name: "ExampleNewsletterFormFails",
  model: Schema.Struct({ email: Schema.String, subscribed: Schema.Boolean, error: Schema.String }),
  message: Msg
}).make({
  init: () => ({ email: "", subscribed: false, error: "" }),
  update: {
    Typed: ($, { value }) => ({ ...$.model, email: value, error: "" }),
    Submitted: ($) =>
      $.model.email.includes("@")
        ? { ...$.model, subscribed: true, error: "" }
        : { ...$.model, error: "Enter an email address, such as you@example.com." }
  },
  view: (h, model) => {
    const state: NewsletterState = model.subscribed
      ? { _tag: "Subscribed" }
      : model.error === "" ? { _tag: "Idle" } : { _tag: "Failed", message: model.error }
    return NewsletterForm(h, {
      id: "example-newsletter-fails",
      label: "Get rota tips by email",
      value: model.email,
      state,
      onUpdate: (value) => Msg.Typed({ value }),
      onSubmit: () => Msg.Submitted(),
      class: "w-full max-w-md"
    })
  }
})

export default <M>(h: Html.H<M>) => Demo(h, { key: "newsletter-form-fails" })
