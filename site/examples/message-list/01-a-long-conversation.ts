import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import type { Run } from "fibre-ui"
import { ChatMessage } from "#ui/chat-message"
import { MessageList, messageListRef } from "#ui/message-list"

export const meta = { title: "A long conversation", about: "Scroll up and the Jump to latest button appears. On `onJump`, add one to `jump` and move focus to `messageListRef(key)`." }

const messages: ReadonlyArray<Run.Message> = Array.from({ length: 30 }, (_, index) => ({
  _tag: "Message",
  id: `m${index}`,
  role: index % 2 === 0 ? "user" : "assistant",
  text: index % 2 === 0 ? `What's on the rota for day ${index / 2 + 1}?` : `Day ${(index + 1) / 2}: four nurses on days, three on nights.`,
  streaming: false
}))

const Msg = UiSchema.TaggedEnum({ Scrolled: { atEnd: Schema.Boolean }, Jumped: {} })

const Demo = Html.component({
  name: "ExampleMessageListLong",
  model: Schema.Struct({ atEnd: Schema.Boolean, jump: Schema.Number }),
  message: Msg
}).make({
  init: () => ({ atEnd: true, jump: 0 }),
  update: {
    Scrolled: ($, { atEnd }) => ({ ...$.model, atEnd }),
    Jumped: ($) =>
      $.set({ ...$.model, jump: $.model.jump + 1 })
        .run(HtmlCommand.Focus.make({ ref: messageListRef("example-long") }).pipe(Command.asNoop))
  },
  view: (h, model) =>
    MessageList(h, {
      key: "example-long",
      label: "Rota conversation",
      keys: messages.map((message) => message.id),
      item: (index) => ChatMessage(h, { key: `example-long-${index}`, message: messages[index]! }),
      atEnd: model.atEnd,
      jump: model.jump,
      onScrolled: (atEnd) => Msg.Scrolled({ atEnd }),
      onJump: Msg.Jumped(),
      estimate: 64,
      class: "h-80 w-full max-w-lg rounded-lg border bg-card"
    })
})

export default <M>(h: Html.H<M>) => Demo(h, { key: "message-list-long" })
