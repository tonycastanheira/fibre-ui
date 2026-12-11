import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ChatComposer } from "#ui/chat-composer"

export const meta = { title: "Turned off", about: "`disabled` turns the field off, and hides the attach button if there is one, such as while signed out. Say why next to it." }

const Msg = UiSchema.TaggedEnum({ Typed: { value: Schema.String }, Sent: {} })

const Demo = Html.component({
  name: "ExampleChatComposerDisabled",
  model: Schema.Struct({}),
  message: Msg
}).make({
  init: () => ({}),
  update: { Typed: ($) => $.model, Sent: ($) => $.model },
  view: (h) =>
    h.div.class("grid w-full max-w-lg gap-2").children(
      ChatComposer(h, {
        key: "example-composer-disabled",
        value: "",
        disabled: true,
        placeholder: "Sign in to ask the assistant",
        onInput: (value) => Msg.Typed({ value }),
        onSend: Msg.Sent()
      }),
      h.p.class("m-0 text-xs text-muted-foreground").children("Your session has ended. Sign in again to keep asking.")
    )
})

export default <M>(h: Html.H<M>) => Demo(h, { key: "chat-composer-disabled" })
