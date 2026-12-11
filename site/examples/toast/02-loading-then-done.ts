import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToastProvider } from "effect/ui/kit"
import { Button } from "#ui/button"
import { Toaster } from "#ui/toast"

export const meta = { title: "Loading, then done", about: "Add the toast with `type: \"loading\"` as the work starts, then send `RequestedUpdate` with the same `id` when it ends." }

const Message = UiSchema.TaggedEnum({ Clicked: {}, Uploaded: { id: Schema.String } })

const Upload = Command.make("example/toast-upload", { args: { id: Schema.String } }, ({ id }) =>
  Effect.sleep("2 seconds").pipe(Effect.as(Message.Uploaded({ id }))))

const UploadButton = Html.component({ name: "ExampleToastLoading", model: Schema.Struct({ count: Schema.Number }), message: Message }).make({
  init: () => ({ count: 0 }),
  update: {
    Clicked: ($) => {
      const id = `upload-${$.model.count}`
      return $.set({ count: $.model.count + 1 })
        .send(ToastProvider, { _tag: "RequestedAdd", toast: { id, title: "Uploading the scans…", type: "loading" } })
        .run(Upload.make({ id }))
    },
    Uploaded: ($, { id }) =>
      $.send(ToastProvider, { _tag: "RequestedUpdate", id, title: "Scans uploaded", description: "12 files are ready to review.", type: "success" })
  },
  view: (h) => Button(h, { variant: "outline", onPress: Message.Clicked() }).children("Upload scans")
})

export default <Msg>(h: Html.H<Msg>) =>
  ToastProvider(h, {
    key: "toast-loading-then-done",
    view: (toastProvider) => h.div.children(UploadButton(h, { key: "toast-loading-then-done-button" }), Toaster(h, toastProvider, { label: "Upload notifications", position: "bottom-center" }))
  })
