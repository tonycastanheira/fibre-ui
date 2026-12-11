import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToastProvider } from "effect/ui/kit"
import { Button } from "#ui/button"
import { Toast, ToastAction, ToastClose, ToastContent, ToastDescription, ToastIcon, ToastText, ToastTitle, ToastViewport } from "#ui/toast"

export const meta = { title: "With an action", about: "Compose the parts yourself to add a `ToastAction`. Its message goes to the component that draws the toasts." }

const ExportMessage = UiSchema.TaggedEnum({ Clicked: {} })

const ExportButton = Html.component({ name: "ExampleToastExportButton", model: Schema.Struct({ count: Schema.Number }), message: ExportMessage }).make({
  init: () => ({ count: 0 }),
  update: {
    Clicked: ($) =>
      $.set({ count: $.model.count + 1 }).send(ToastProvider, {
        _tag: "RequestedAdd",
        toast: { id: `export-${$.model.count}`, title: "Report exported", description: "march-invoices.csv", type: "success" }
      })
  },
  view: (h) => Button(h, { variant: "outline", onPress: ExportMessage.Clicked() }).children("Export report")
})

const Message = UiSchema.TaggedEnum({ Opened: { id: Schema.String } })

const Demo = Html.component({ name: "ExampleToastWithAnAction", model: Schema.Struct({ opened: Schema.String }), message: Message }).make({
  init: () => ({ opened: "" }),
  update: { Opened: (_, { id }) => ({ opened: `Opened the file from ${id}.` }) },
  view: (h, model) =>
    ToastProvider(h, {
      key: "toast-with-an-action",
      view: (toastProvider) =>
        h.div.class("grid justify-items-start gap-3").children(
          ExportButton(h, { key: "toast-with-an-action-button" }),
          h.p.class("m-0 min-h-5 text-[13px] text-muted-foreground").attr("role", "status").children(model.opened),
          ToastViewport(h, toastProvider, { label: "Report notifications", position: "bottom-left" }).children(
            ...toastProvider.toasts.map((toast) =>
              Toast(h, toastProvider, toast).children(
                ToastContent(h, toastProvider, toast).children(
                  ToastIcon(h, toast),
                  ToastText(h).children(ToastTitle(h, toastProvider, toast), ToastDescription(h, toastProvider, toast)),
                  ToastAction(h, toastProvider, toast).on("click", Message.Opened({ id: toast.id })).children("Open")
                ),
                ToastClose(h, toastProvider, toast)
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "toast-with-an-action-demo" })
