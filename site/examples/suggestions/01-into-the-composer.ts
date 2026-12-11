import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ChatComposer } from "#ui/chat-composer"
import { Suggestions } from "#ui/suggestions"

export const meta = { title: "Into the composer", about: "Here `onPick` puts the prompt in the draft to edit before sending. A short `label` can stand for a longer `value`." }

const Msg = UiSchema.TaggedEnum({ Typed: { value: Schema.String }, Sent: {} })

const Demo = Html.component({
  name: "ExampleSuggestionsComposer",
  model: Schema.Struct({ draft: Schema.String }),
  message: Msg
}).make({
  init: () => ({ draft: "" }),
  update: { Typed: (_, { value }) => ({ draft: value }), Sent: () => ({ draft: "" }) },
  view: (h, model) =>
    h.div.class("grid w-full max-w-lg gap-3").children(
      Suggestions(h, {
        label: "Suggested prompts",
        items: [
          { label: "Overdue invoices", value: "List the invoices more than 30 days overdue, oldest first." },
          { label: "This month's total", value: "What have we billed this month, and how does it compare with last month?" }
        ],
        onPick: (value) => Msg.Typed({ value })
      }),
      ChatComposer(h, { key: "example-suggestions", value: model.draft, onInput: (value) => Msg.Typed({ value }), onSend: Msg.Sent() })
    )
})

export default <M>(h: Html.H<M>) => Demo(h, { key: "suggestions-composer" })
