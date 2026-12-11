import type { Html } from "effect/ui/html"
import { ChatMessage } from "#ui/chat-message"

export const meta = { title: "While a reply streams", about: "`streaming: true` ends the text with a caret and sets `aria-busy`; the copy button waits until it's done." }

export default <Msg>(h: Html.H<Msg>) =>
  ChatMessage(h, {
    key: "example-streaming",
    message: { _tag: "Message", id: "a2", role: "assistant", text: "The overdue invoices are mostly from October, and two of them", streaming: true },
    class: "w-full max-w-lg"
  })
