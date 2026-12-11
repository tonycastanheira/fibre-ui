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

export const meta = { title: "Small, and not destructive", about: "`size: \"sm\"` for a short question. Name the answers after what they do, not Yes and No." }

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean }, Discarded: {} })

const Demo = Html.component({
  name: "ExampleAlertDialogSmall",
  model: Schema.Struct({ open: Schema.Boolean, discarded: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false, discarded: false }),
  update: {
    Opened: ($, { open }) => ({ ...$.model, open }),
    Discarded: () => ({ open: false, discarded: true })
  },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-3").children(
      AlertDialog(h, {
        key: "alert-dialog-small",
        props: { open: model.open },
        onEmit: { RequestedOpen: () => Message.Opened({ open: true }), RequestedClose: () => Message.Opened({ open: false }), Settled: () => undefined },
        view: (alertDialog) =>
          h.div.children(
            alertDialog.trigger(h.button.class(buttonVariants({ variant: "outline" }))).children("Leave the editor"),
            alertDialog.portal(h.div)?.children(
              AlertDialogBackdrop(h, alertDialog),
              AlertDialogViewport(h, alertDialog).children(
                AlertDialogPopup(h, alertDialog, { size: "sm" }).children(
                  AlertDialogHeader(h).children(
                    AlertDialogTitle(h, alertDialog).children("Discard your changes?"),
                    AlertDialogDescription(h, alertDialog).children("The edits since your last save will be lost.")
                  ),
                  AlertDialogFooter(h).children(
                    alertDialog.initialFocus(alertDialog.close(h.button.class(buttonVariants({ variant: "outline" })))).children("Keep editing"),
                    Button(h, { onPress: Message.Discarded() }).children("Discard")
                  )
                )
              )
            )
          )
      }),
      h.p.class("m-0 min-h-5 text-[13px] text-muted-foreground").attr("role", "status").children(model.discarded ? "Changes discarded." : "")
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "alert-dialog-small-demo" })
