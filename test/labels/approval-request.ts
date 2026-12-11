import { ApprovalRequest, approvalRequestLabels } from "../../ui/approval-request.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// Drawn twice: with a tool call, and without one, for both headings.
export default {
  component: "approval-request",
  english: approvalRequestLabels,
  view: (h, labels) =>
    h.div.children(
      ApprovalRequest(h, {
        interrupt: { id: "a", reason: "tool_call", message: "Enviar?", toolCallId: "c" },
        call: { _tag: "ToolCall", id: "c", name: "enviar_email", args: "{\"para\":\"equipa\"}", state: "waiting" },
        onApprove: noop,
        onDeny: noop,
        onReason: () => noop,
        labels
      }),
      ApprovalRequest(h, {
        interrupt: { id: "b", reason: "confirm", message: "Continuar?" },
        onApprove: noop,
        onDeny: noop,
        labels
      })
    )
} satisfies LabelFixture
