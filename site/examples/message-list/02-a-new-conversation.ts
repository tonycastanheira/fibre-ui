import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import type { Run } from "fibre-ui"
import { ChatMessage } from "#ui/chat-message"
import { MessageList } from "#ui/message-list"

export const meta = { title: "A short conversation", about: "A few messages sit at the bottom, by the composer, as in a chat. `jumpLabel` translates the button." }

const messages: ReadonlyArray<Run.Message> = [
  { _tag: "Message", id: "q", role: "user", text: "Quanto falta faturar este mês?", streaming: false },
  { _tag: "Message", id: "a", role: "assistant", text: "Faltam 6 faturas, no total de 3 240 €.", streaming: false }
]

const Msg = UiSchema.TaggedEnum({ Scrolled: { atEnd: Schema.Boolean }, Jumped: {} })

const Demo = Html.component({
  name: "ExampleMessageListShort",
  model: Schema.Struct({ atEnd: Schema.Boolean, jump: Schema.Number }),
  message: Msg
}).make({
  init: () => ({ atEnd: true, jump: 0 }),
  update: {
    Scrolled: ($, { atEnd }) => ({ ...$.model, atEnd }),
    Jumped: ($) => ({ ...$.model, jump: $.model.jump + 1 })
  },
  view: (h, model) =>
    h.div.attr("lang", "pt").class("w-full max-w-lg").children(
      MessageList(h, {
        key: "example-short",
        label: "Conversa",
        keys: messages.map((message) => message.id),
        item: (index) => ChatMessage(h, { key: `example-short-${index}`, message: messages[index]!, copyLabel: "Copiar resposta", speakerLabel: index === 0 ? "Disse" : "O assistente disse" }),
        atEnd: model.atEnd,
        jump: model.jump,
        onScrolled: (atEnd) => Msg.Scrolled({ atEnd }),
        onJump: Msg.Jumped(),
        jumpLabel: "Ir para o fim",
        class: "h-64 rounded-lg border bg-card"
      })
    )
})

export default <M>(h: Html.H<M>) => Demo(h, { key: "message-list-short" })
