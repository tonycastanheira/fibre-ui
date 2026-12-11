import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToastProvider } from "effect/ui/kit"
import { Button } from "#ui/button"
import { Toaster } from "#ui/toast"

export const meta = { title: "At the top, and urgent", about: "`position: \"top-center\"` moves the stack. `priority: \"high\"` reads a failure out at once: keep it for failures." }

const Message = UiSchema.TaggedEnum({ Clicked: {} })

const SyncButton = Html.component({ name: "ExampleToastTopCenter", model: Schema.Struct({ count: Schema.Number }), message: Message }).make({
  init: () => ({ count: 0 }),
  update: {
    Clicked: ($) =>
      $.set({ count: $.model.count + 1 }).send(ToastProvider, {
        _tag: "RequestedAdd",
        toast: {
          id: `sync-failed-${$.model.count}`,
          title: "Couldn't sync the rota",
          description: "You're offline. Changes are kept and sent when you're back.",
          type: "error",
          priority: "high"
        }
      })
  },
  view: (h) => Button(h, { variant: "outline", onPress: Message.Clicked() }).children("Sync rota")
})

export default <Msg>(h: Html.H<Msg>) =>
  ToastProvider(h, {
    key: "toast-top-center",
    view: (toastProvider) =>
      h.div.children(SyncButton(h, { key: "toast-top-center-button" }), Toaster(h, toastProvider, { label: "Sync notifications", position: "top-center" }))
  })
