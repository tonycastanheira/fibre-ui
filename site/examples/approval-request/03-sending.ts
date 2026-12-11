import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ApprovalRequest } from "#ui/approval-request"

export const meta = { title: "While the answer is sent", about: "`busy: true` sets `aria-busy` and stops the buttons taking a second press." }

const Msg = UiSchema.TaggedEnum({ Answered: {} })

const Demo = Html.component({
  name: "ExampleApprovalRequestBusy",
  model: Schema.Struct({}),
  message: Msg
}).make({
  init: () => ({}),
  update: { Answered: ($) => $.model },
  view: (h) =>
    ApprovalRequest(h, {
      headingLevel: 4,
      interrupt: { id: "example-busy", reason: "tool_call", message: "Email the rota to all ward managers?", toolCallId: "rota" },
      call: { _tag: "ToolCall", id: "rota", name: "post_rota", args: '{"to":"ward-managers","subject":"December rota"}', state: "waiting" },
      busy: true,
      onApprove: Msg.Answered(),
      onDeny: Msg.Answered()
    })
})

export default <M>(h: Html.H<M>) => Demo(h, { key: "approval-request-busy" })
