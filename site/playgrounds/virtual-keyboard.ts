import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "#ui/button"
import { Input } from "#ui/input"
import { KeyboardBar, KeyboardInset } from "#ui/virtual-keyboard"
import { playground } from "../playground.ts"

const parts = ["KeyboardBar", "KeyboardInset"] as const

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String }, Sent: {} })

// The draft lives here, so the field takes typing: on a phone, focusing it
// opens the keyboard and the bar or the inset follows it.
const Preview = Html.component({
  name: "PlaygroundVirtualKeyboardPreview",
  props: Schema.Struct({ part: Schema.Literals(parts), action: Schema.String }),
  model: Schema.Struct({ draft: Schema.String }),
  message: Message
}).make({
  init: () => ({ draft: "" }),
  update: { Typed: (_, { value }) => ({ draft: value }), Sent: () => ({ draft: "" }) },
  view: (h, model) =>
    h.div.class("relative h-64 w-72 max-w-full transform-gpu overflow-hidden rounded-xl border bg-card").children(
      h.props.part === "KeyboardInset"
        ? KeyboardInset(h, { class: "grid h-full content-end gap-2 p-3" }).children(
          Input(h, { props: { value: model.draft }, onUpdate: ({ value }) => Message.Typed({ value }) })
            .attrs({ "aria-label": "Handover note", placeholder: "Handover note" }),
          Button(h, { size: "sm", onPress: Message.Sent() }).children(h.props.action)
        )
        : KeyboardBar(h).children(
          Input(h, { props: { value: model.draft }, onUpdate: ({ value }) => Message.Typed({ value }), class: "flex-1" })
            .attrs({ "aria-label": "Message", placeholder: "Message" }),
          Button(h, { size: "sm", onPress: Message.Sent() }).children(h.props.action)
        )
    )
})

export default playground({
  name: "virtual-keyboard",
  controls: [
    { kind: "choice", name: "part", label: "Part", options: parts, initial: "KeyboardBar" },
    { kind: "text", name: "action", label: "Action", initial: "Send" }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "virtual-keyboard-playground-preview",
      props: { part: parts.find((each) => each === values.text("part")) ?? "KeyboardBar", action: values.text("action") }
    }),
  code: (values) =>
    values.text("part") === "KeyboardInset"
      ? `KeyboardInset(h, { class: "grid min-h-dvh content-end gap-2 p-3" }).children(
  Input(h, { props: { value: model.note }, onUpdate: ({ value }) => Msg.TypedNote({ value }) }).attr("aria-label", "Handover note"),
  Button(h, { size: "sm", onPress: Msg.Saved() }).children(${JSON.stringify(values.text("action"))})
)`
      : `KeyboardBar(h).children(
  Input(h, { props: { value: model.draft }, onUpdate: ({ value }) => Msg.Typed({ value }), class: "flex-1" }).attr("aria-label", "Message"),
  Button(h, { size: "sm", onPress: Msg.Sent() }).children(${JSON.stringify(values.text("action"))})
)`
})
