import type { Html } from "effect/ui/html"
import { Plan } from "#ui/plan"

export const meta = { title: "When a task fails", about: "Failed and skipped tasks keep their own icons, and `detail` says why under the task." }

export default <Msg>(h: Html.H<Msg>) =>
  Plan(h, {
    title: "Close November's books",
    tasks: [
      { id: "export", label: "Export the invoices", state: "done", detail: "214 invoices" },
      { id: "match", label: "Match payments to invoices", state: "failed", detail: "The bank feed stopped at 28 November" },
      { id: "remind", label: "Send payment reminders", state: "skipped", detail: "Needs the matched payments" },
      { id: "report", label: "Write the month's summary", state: "pending" }
    ],
    class: "w-full max-w-md"
  })
