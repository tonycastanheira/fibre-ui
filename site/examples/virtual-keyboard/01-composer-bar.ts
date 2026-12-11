import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "#ui/button"
import { Input } from "#ui/input"
import { KeyboardBar } from "#ui/virtual-keyboard"

export const meta = { title: "Message composer", about: "`KeyboardBar` holds a composer at the bottom of a phone screen and lifts it above the on-screen keyboard while someone types." }

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String }, Sent: {} })

const Demo = Html.component({ name: "ExampleVirtualKeyboardComposer", model: Schema.Struct({ draft: Schema.String, sent: Schema.Number }), message: Message }).make({
  init: () => ({ draft: "", sent: 0 }),
  update: {
    Typed: ($, { value }) => ({ draft: value, sent: $.model.sent }),
    Sent: ($) => ({ draft: "", sent: $.model.draft.trim() === "" ? $.model.sent : $.model.sent + 1 })
  },
  view: (h, model) =>
    h.div.class("relative h-56 w-full max-w-xs transform-gpu overflow-hidden rounded-xl border bg-card").children(
      h.p.class("m-0 p-3 text-[13px] text-muted-foreground").children(model.sent === 0 ? "No messages yet." : `${model.sent} sent.`),
      KeyboardBar(h).children(
        Input(h, { props: { value: model.draft }, onUpdate: ({ value }) => Message.Typed({ value }), class: "flex-1" })
          .attrs({ "aria-label": "Message to the ward", placeholder: "Message" }),
        Button(h, { size: "sm", onPress: Message.Sent() }).children("Send")
      )
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "virtual-keyboard-composer" })
