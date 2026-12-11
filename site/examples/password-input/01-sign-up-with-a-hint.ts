import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { PasswordInput } from "#ui/password-input"

export const meta = { title: "Sign-up with a hint", about: "`autocomplete: \"new-password\"` lets a password manager offer a new one, and `describedBy` reads the rule out with the field." }

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String }, Toggled: {} })

const Demo = Html.component({
  name: "ExamplePasswordInputSignUp",
  model: Schema.Struct({ value: Schema.String, visible: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ value: "", visible: false }),
  update: {
    Typed: ($, { value }) => ({ ...$.model, value }),
    Toggled: ($) => ({ ...$.model, visible: !$.model.visible })
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-80 gap-1.5 text-[13px]").children(
      h.label.class("font-medium").attr("for", "password-input-sign-up").children("Choose a password"),
      PasswordInput(h, {
        id: "password-input-sign-up",
        name: "password",
        autocomplete: "new-password",
        describedBy: "password-input-sign-up-hint",
        value: model.value,
        visible: model.visible,
        onUpdate: (value) => Message.Typed({ value }),
        onToggle: () => Message.Toggled()
      }),
      h.p.class("m-0 text-muted-foreground").attr("id", "password-input-sign-up-hint").children("At least 12 characters.")
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "password-input-sign-up" })
