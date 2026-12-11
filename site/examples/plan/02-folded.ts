import type { Html } from "effect/ui/html"
import { Plan } from "#ui/plan"

export const meta = { title: "Folded once it's done", about: "`open: false` starts it folded to its summary, which still counts what's done." }

export default <Msg>(h: Html.H<Msg>) =>
  Plan(h, {
    title: "Plan",
    open: false,
    tasks: [
      { id: "read", label: "Read the discharge notes", state: "done" },
      { id: "check", label: "Check the medication list", state: "done" },
      { id: "write", label: "Write the handover", state: "done" }
    ],
    class: "w-full max-w-md"
  })
