import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ApprovalRequest } from "#ui/approval-request"

export const meta = { title: "Asking why", about: "With `onReason`, a field lets the person say why they deny it. Keep the reason in your model." }

const Msg = UiSchema.TaggedEnum({ Typed: { value: Schema.String }, Answered: { approved: Schema.Boolean } })

const Demo = Html.component({
  name: "ExampleApprovalRequestReason",
  model: Schema.Struct({ reason: Schema.String, answer: Schema.String }),
  message: Msg
}).make({
  init: () => ({ reason: "", answer: "" }),
  update: {
    Typed: ($, { value }) => ({ ...$.model, reason: value }),
    Answered: ($, { approved }) => ({ ...$.model, answer: approved ? "Approved." : `Denied. ${$.model.reason}`.trim() })
  },
  view: (h, model) =>
    model.answer !== ""
      ? h.p.class("m-0 text-[13px] text-muted-foreground").children(model.answer)
      : ApprovalRequest(h, {
      headingLevel: 4,
        interrupt: { id: "example-reason", reason: "tool_call", message: "Refund invoice INV-2041 in full?", toolCallId: "refund" },
        call: { _tag: "ToolCall", id: "refund", name: "issue_refund", args: '{"invoice":"INV-2041","amount":480}', state: "waiting" },
        reason: model.reason,
        onReason: (value) => Msg.Typed({ value }),
        onApprove: Msg.Answered({ approved: true }),
        onDeny: Msg.Answered({ approved: false })
      })
})

export default <M>(h: Html.H<M>) => Demo(h, { key: "approval-request-reason" })
