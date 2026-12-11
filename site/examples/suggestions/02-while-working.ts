import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { AgentStatus } from "#ui/agent-status"
import { Suggestions } from "#ui/suggestions"

export const meta = { title: "Waiting while the agent works", about: "`disabled` marks every chip `aria-disabled` and ignores presses until the agent is free again." }

const Msg = UiSchema.TaggedEnum({ Picked: { value: Schema.String } })

const Demo = Html.component({
  name: "ExampleSuggestionsDisabled",
  model: Schema.Struct({ picked: Schema.String }),
  message: Msg
}).make({
  init: () => ({ picked: "Checking the rota for gaps" }),
  update: { Picked: (_, { value }) => ({ picked: value }) },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-3").children(
      AgentStatus(h, { state: "working", label: model.picked }),
      Suggestions(h, {
        label: "Follow-up prompts",
        disabled: true,
        items: [{ value: "Fill the gaps from the bank list" }, { value: "Email the ward managers" }],
        onPick: (value) => Msg.Picked({ value })
      })
    )
})

export default <M>(h: Html.H<M>) => Demo(h, { key: "suggestions-disabled" })
