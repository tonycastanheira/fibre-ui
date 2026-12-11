import { Button } from "#ui/button"
import { Input } from "#ui/input"
import { KeyboardBar, KeyboardInset } from "#ui/virtual-keyboard"
import { playground } from "../playground.ts"

const parts = ["KeyboardBar", "KeyboardInset"] as const

export default playground({
  name: "virtual-keyboard",
  controls: [
    { kind: "choice", name: "part", label: "Part", options: parts, initial: "KeyboardBar" },
    { kind: "text", name: "action", label: "Action", initial: "Send" }
  ],
  render: (h, values) =>
    h.div.class("relative h-64 w-72 transform-gpu overflow-hidden rounded-xl border bg-card").children(
      values.text("part") === "KeyboardInset"
        ? KeyboardInset(h, { class: "grid h-full content-end gap-2 p-3" }).children(
          Input(h, { props: { value: "" } }).attrs({ "aria-label": "Handover note", placeholder: "Handover note" }),
          Button(h, { size: "sm" }).children(values.text("action"))
        )
        : KeyboardBar(h).children(
          Input(h, { props: { value: "" }, class: "flex-1" }).attrs({ "aria-label": "Message", placeholder: "Message" }),
          Button(h, { size: "sm" }).children(values.text("action"))
        )
    ),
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
