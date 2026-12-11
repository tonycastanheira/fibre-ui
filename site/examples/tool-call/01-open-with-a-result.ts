import type { Html } from "effect/ui/html"
import { ToolCall } from "#ui/tool-call"

export const meta = { title: "Open, with its result", about: "`open` shows the arguments and the result from the start; JSON is indented for reading." }

export default <Msg>(h: Html.H<Msg>) =>
  ToolCall(h, {
    open: true,
    call: {
      _tag: "ToolCall",
      id: "example-open",
      name: "find_invoices",
      args: '{"status":"overdue","olderThanDays":30}',
      state: "done",
      result: { count: 2, invoices: ["INV-1988", "INV-2004"] }
    },
    class: "w-full max-w-lg"
  })
