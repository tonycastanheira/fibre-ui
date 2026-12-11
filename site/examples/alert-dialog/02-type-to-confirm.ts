import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { AlertDialog } from "effect/ui/kit"
import {
  AlertDialogBackdrop,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogViewport
} from "#ui/alert-dialog"
import { Button, buttonVariants } from "#ui/button"
import { Input } from "#ui/input"

export const meta = { title: "Type the name to confirm", about: "For the worst losses, the delete button stays disabled until the name is typed. Focus starts on the field." }

const name = "ward-rota"

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean }, Typed: { value: Schema.String }, Deleted: {} })

const Demo = Html.component({
  name: "ExampleAlertDialogTypeToConfirm",
  model: Schema.Struct({ open: Schema.Boolean, typed: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, typed: "" }),
  update: {
    Opened: (_, { open }) => ({ open, typed: "" }),
    Typed: ($, { value }) => ({ ...$.model, typed: value }),
    Deleted: () => ({ open: false, typed: "" })
  },
  view: (h, model) =>
    AlertDialog(h, {
      key: "alert-dialog-type-to-confirm",
      props: { open: model.open },
      onEmit: { RequestedOpen: () => Message.Opened({ open: true }), RequestedClose: () => Message.Opened({ open: false }), Settled: () => undefined },
      view: (alertDialog) =>
        h.div.children(
          alertDialog.trigger(h.button.class(buttonVariants({ variant: "destructive" }))).children("Delete repository"),
          alertDialog.portal(h.div)?.children(
            AlertDialogBackdrop(h, alertDialog),
            AlertDialogViewport(h, alertDialog).children(
              AlertDialogPopup(h, alertDialog).children(
                AlertDialogHeader(h).children(
                  AlertDialogTitle(h, alertDialog).children(`Delete ${name}?`),
                  AlertDialogDescription(h, alertDialog).children("Its files, history and settings go for good. Type its name to confirm.")
                ),
                h.label.class("grid gap-1.5 font-medium").children(
                  "Repository name",
                  Input(h, {
                    element: alertDialog.initialFocus(h.input),
                    props: { value: model.typed },
                    onUpdate: ({ value }) => Message.Typed({ value })
                  }).attr("autocomplete", "off")
                ),
                AlertDialogFooter(h).children(
                  alertDialog.close(h.button.class(buttonVariants({ variant: "outline" }))).children("Cancel"),
                  Button(h, { variant: "destructive", onPress: Message.Deleted(), props: { disabled: model.typed !== name } }).children("Delete")
                )
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "alert-dialog-type-to-confirm-demo" })
