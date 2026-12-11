import type { Html } from "effect/ui/html"
import { ChatMessage } from "#ui/chat-message"

export const meta = { title: "A short exchange", about: "The person's message sits on the right; the reply runs the column's width, with a copy button once it's finished." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid w-full max-w-lg gap-4").children(
    ChatMessage(h, {
      key: "example-exchange-u1",
      message: { _tag: "Message", id: "u1", role: "user", text: "How many beds are free on ward 4?", streaming: false }
    }),
    ChatMessage(h, {
      key: "example-exchange-a1",
      message: { _tag: "Message", id: "a1", role: "assistant", text: "Three, as of 14:00.\nTwo more are expected after the evening discharges.", streaming: false }
    })
  )
