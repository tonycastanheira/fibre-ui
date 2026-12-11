import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToastProvider } from "effect/ui/kit"
import { Button } from "#ui/button"
import { Toaster, type ToastPosition } from "#ui/toast"
import { options, playground } from "../playground.ts"

const types = ["success", "error", "warning", "info"] as const
const positions = ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"] as const satisfies ReadonlyArray<
  ToastPosition
>

const Settings = Schema.Struct({
  type: Schema.Literals(types),
  title: Schema.String,
  description: Schema.Boolean
})

const Message = UiSchema.TaggedEnum({ Clicked: {} })

const Sender = Html.component({
  name: "PlaygroundToastSender",
  props: Settings,
  model: Schema.Struct({ count: Schema.Number }),
  message: Message
}).make({
  init: () => ({ count: 0 }),
  update: {
    Clicked: ($) =>
      $.set({ count: $.model.count + 1 }).send(ToastProvider, {
        _tag: "RequestedAdd",
        toast: {
          id: `playground-toast-${$.model.count}`,
          title: $.props.title,
          type: $.props.type,
          ...($.props.description ? { description: "The changes are saved. Nobody else can see them yet." } : {})
        }
      })
  },
  view: (h) => Button(h, { variant: "outline", onPress: Message.Clicked() }).children("Show toast")
})

export default playground({
  name: "toast",
  controls: [
    { kind: "choice", name: "type", label: "Type", options: types, initial: "success" },
    { kind: "choice", name: "position", label: "Position", options: positions, initial: "bottom-right" },
    { kind: "toggle", name: "description", label: "Description", initial: true },
    { kind: "text", name: "title", label: "Title", initial: "Draft saved" }
  ],
  render: (h, values) =>
    ToastProvider(h, {
      key: "playground-toast-provider",
      view: (toastProvider) =>
        h.div.children(
          Sender(h, {
            key: "playground-toast-sender",
            props: {
              type: types.find((each) => each === values.text("type")) ?? "success",
              title: values.text("title"),
              description: values.on("description")
            }
          }),
          Toaster(h, toastProvider, { label: "Playground notifications", position: positions.find((each) => each === values.text("position")) ?? "bottom-right" })
        )
    }),
  code: (values) => {
    const position = options({ position: values.text("position") }, { position: "bottom-right" })
    const description = values.on("description") ? `,\n    description: "The changes are saved. Nobody else can see them yet."` : ""
    return `// Inside the provider's view, once:
Toaster(h, toastProvider${position === "" ? "" : `, ${position}`})

// In an update below the provider:
$.send(ToastProvider, {
  _tag: "RequestedAdd",
  toast: {
    id: "draft-saved",
    title: ${JSON.stringify(values.text("title"))},
    type: ${JSON.stringify(values.text("type"))}${description}
  }
})`
  }
})
