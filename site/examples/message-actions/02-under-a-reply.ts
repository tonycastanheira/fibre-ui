import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ChatMessage } from "#ui/chat-message"
import { MessageActions } from "#ui/message-actions"

export const meta = { title: "Under a chat message", about: "Pass it as a `ChatMessage`'s `actions`. Keep the rating in your model; pressing the chosen thumb again clears it, and asking again here clears it too." }

const Feedback = Schema.Literals(["good", "bad"])
const Msg = UiSchema.TaggedEnum({ Rated: { feedback: Schema.optionalKey(Feedback) }, Regenerated: {} })
const text = "The December rota has 3 gaps, all on night shifts."

const Demo = Html.component({
  name: "ExampleMessageActionsReply",
  model: Schema.Struct({ feedback: Schema.optionalKey(Feedback) }),
  message: Msg
}).make({
  init: () => ({}),
  update: {
    Rated: (_, { feedback }) => (feedback === undefined ? {} : { feedback }),
    Regenerated: () => ({})
  },
  view: (h, model) =>
    ChatMessage(h, {
      key: "example-actions-reply",
      message: { _tag: "Message", id: "reply", role: "assistant", text, streaming: false },
      actions: MessageActions(h, {
        key: "example-actions-reply-actions",
        text,
        onRegenerate: Msg.Regenerated(),
        ...(model.feedback === undefined ? {} : { feedback: model.feedback }),
        onFeedback: (feedback) => Msg.Rated(feedback === undefined ? {} : { feedback })
      }),
      class: "w-full max-w-lg"
    })
})

export default <M>(h: Html.H<M>) => Demo(h, { key: "message-actions-reply" })
