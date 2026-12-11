import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { NewsletterForm } from "#ui/newsletter-form"

export const meta = { title: "A waitlist under a heading", about: "When a heading above says the same, `hideLabel` keeps the label for screen readers only. `submitLabel` changes the button." }

const Msg = UiSchema.TaggedEnum({ Typed: { value: Schema.String }, Submitted: {} })

const Demo = Html.component({
  name: "ExampleNewsletterFormWaitlist",
  model: Schema.Struct({ email: Schema.String, joined: Schema.Boolean }),
  message: Msg
}).make({
  init: () => ({ email: "", joined: false }),
  update: {
    Typed: ($, { value }) => ({ ...$.model, email: value }),
    Submitted: ($) => ({ ...$.model, joined: true })
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-md gap-3 rounded-xl border bg-card p-5").children(
      h.h4.class("m-0 text-base font-semibold").children("Join the waitlist for billing"),
      NewsletterForm(h, {
        id: "example-newsletter-waitlist",
        label: "Join the waitlist for billing",
        hideLabel: true,
        submitLabel: "Join",
        subscribedLabel: "You're on the list. We'll write when it opens.",
        value: model.email,
        state: model.joined ? { _tag: "Subscribed" } : { _tag: "Idle" },
        onUpdate: (value) => Msg.Typed({ value }),
        onSubmit: () => Msg.Submitted()
      })
    )
})

export default <M>(h: Html.H<M>) => Demo(h, { key: "newsletter-form-waitlist" })
