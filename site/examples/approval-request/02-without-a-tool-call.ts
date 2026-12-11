import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ApprovalRequest } from "#ui/approval-request"

export const meta = { title: "A question, not a tool", about: "Without a `call` it asks the interrupt's `message` alone. `approveLabel` and `denyLabel` fit the buttons to the question." }

const Msg = UiSchema.TaggedEnum({ Answered: { approved: Schema.Boolean } })

const Demo = Html.component({
  name: "ExampleApprovalRequestQuestion",
  model: Schema.Struct({ answer: Schema.String }),
  message: Msg
}).make({
  init: () => ({ answer: "" }),
  update: { Answered: ($, { approved }) => ({ answer: approved ? "Carrying on with 212 rows." : "Stopped before the import." }) },
  view: (h, model) =>
    model.answer !== ""
      ? h.p.class("m-0 text-[13px] text-muted-foreground").children(model.answer)
      : ApprovalRequest(h, {
      headingLevel: 4,
        interrupt: { id: "example-question", reason: "confirm", message: "8 rows have no ward. Import the other 212 anyway?" },
        title: "Some rows are incomplete",
        approveLabel: "Import 212 rows",
        denyLabel: "Stop",
        onApprove: Msg.Answered({ approved: true }),
        onDeny: Msg.Answered({ approved: false })
      })
})

export default <M>(h: Html.H<M>) => Demo(h, { key: "approval-request-question" })
