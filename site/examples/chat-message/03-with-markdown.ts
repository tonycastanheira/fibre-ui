import type { Html } from "effect/ui/html"
import type { Run } from "fibre-ui"
import { ChatMessage } from "#ui/chat-message"
import { Markdown } from "#ui/markdown"

export const meta = { title: "Rendering Markdown", about: "Pass `Markdown` as `content` to render the reply's text instead of showing it as it is." }

const message: Run.Message = {
  _tag: "Message",
  id: "a3",
  role: "assistant",
  text: "Two wards are **short-staffed** on Saturday:\n\n- Ward 2: one nurse short on nights\n- Ward 7: two short on days\n\nShall I post the open shifts?",
  streaming: false
}

export default <Msg>(h: Html.H<Msg>) =>
  ChatMessage(h, {
    key: "example-markdown",
    message,
    content: Markdown(h, { key: "example-markdown-md", source: message.text }),
    class: "w-full max-w-lg"
  })
