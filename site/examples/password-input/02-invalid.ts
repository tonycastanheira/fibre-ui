import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { PasswordInput } from "#ui/password-input"

export const meta = { title: "Invalid", about: "`invalid` draws the red border; the error under the field says why, and `describedBy` ties it to the field." }

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String }, Toggled: {} })

const Demo = Html.component({
  name: "ExamplePasswordInputInvalid",
  model: Schema.Struct({ value: Schema.String, visible: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ value: "harbour", visible: false }),
  update: {
    Typed: ($, { value }) => ({ ...$.model, value }),
    Toggled: ($) => ({ ...$.model, visible: !$.model.visible })
  },
  view: (h, model) => {
    const short = model.value.length < 12
    return h.div.class("grid w-full max-w-80 gap-1.5 text-[13px]").children(
      h.label.class("font-medium").attr("for", "password-input-invalid").children("New password"),
      PasswordInput(h, {
        id: "password-input-invalid",
        autocomplete: "new-password",
        invalid: short,
        describedBy: "password-input-invalid-error",
        value: model.value,
        visible: model.visible,
        onUpdate: (value) => Message.Typed({ value }),
        onToggle: () => Message.Toggled()
      }),
      h.p.class(short ? "m-0 text-destructive" : "m-0 text-muted-foreground").attr("id", "password-input-invalid-error")
        .children(short ? `Too short: ${12 - model.value.length} more characters needed.` : "Long enough.")
    )
  }
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "password-input-invalid" })
