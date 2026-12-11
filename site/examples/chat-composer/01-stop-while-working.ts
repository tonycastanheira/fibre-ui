import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ChatComposer } from "#ui/chat-composer"

export const meta = { title: "Stop while it works", about: "With `working` and `onStop`, the send button turns into Stop. The field still takes the next message." }

const Msg = UiSchema.TaggedEnum({ Typed: { value: Schema.String }, Sent: {}, Stopped: {} })

const Demo = Html.component({
  name: "ExampleChatComposerStop",
  model: Schema.Struct({ draft: Schema.String, working: Schema.Boolean }),
  message: Msg
}).make({
  init: () => ({ draft: "Which wards are short-staffed this weekend?", working: false }),
  update: {
    Typed: ($, { value }) => ({ ...$.model, draft: value }),
    Sent: () => ({ draft: "", working: true }),
    Stopped: ($) => ({ ...$.model, working: false })
  },
  view: (h, model) =>
    ChatComposer(h, {
      key: "example-composer-stop",
      value: model.draft,
      working: model.working,
      onInput: (value) => Msg.Typed({ value }),
      onSend: Msg.Sent(),
      onStop: Msg.Stopped(),
      class: "w-full max-w-lg"
    })
})

export default <M>(h: Html.H<M>) => Demo(h, { key: "chat-composer-stop" })
