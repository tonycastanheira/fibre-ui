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
  type AlertDialogSize,
  AlertDialogTitle,
  AlertDialogViewport
} from "#ui/alert-dialog"
import { buttonVariants } from "#ui/button"
import { options, playground } from "../playground.ts"

const sizes = ["sm", "default"] as const satisfies ReadonlyArray<AlertDialogSize>

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const Preview = Html.component({
  name: "PlaygroundAlertDialogPreview",
  props: Schema.Struct({
    size: Schema.Literals(sizes),
    destructive: Schema.Boolean,
    title: Schema.String,
    confirm: Schema.String
  }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  update: { Opened: (_, { open }) => ({ open }) },
  view: (h, model) =>
    AlertDialog(h, {
      key: "playground-alert-dialog",
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Settled: () => undefined
      },
      view: (alertDialog) =>
        h.div.children(
          alertDialog.trigger(h.button.class(buttonVariants({ variant: h.props.destructive ? "destructive" : "outline" })))
            .children(h.props.confirm),
          alertDialog.portal(h.div)?.children(
            AlertDialogBackdrop(h, alertDialog),
            AlertDialogViewport(h, alertDialog).children(
              AlertDialogPopup(h, alertDialog, { size: h.props.size }).children(
                AlertDialogHeader(h).children(
                  AlertDialogTitle(h, alertDialog).children(h.props.title),
                  AlertDialogDescription(h, alertDialog).children("Its pages and files go too. You can't undo this.")
                ),
                AlertDialogFooter(h).children(
                  alertDialog.initialFocus(alertDialog.close(h.button.class(buttonVariants({ variant: "outline" })))).children("Cancel"),
                  alertDialog.close(h.button.class(buttonVariants({ variant: h.props.destructive ? "destructive" : "default" })))
                    .children(h.props.confirm)
                )
              )
            )
          )
        )
    })
})

export default playground({
  name: "alert-dialog",
  controls: [
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "toggle", name: "destructive", label: "Destructive", initial: true },
    { kind: "text", name: "title", label: "Title", initial: "Delete this project?" },
    { kind: "text", name: "confirm", label: "Confirm label", initial: "Delete project" }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "playground-alert-dialog-preview",
      props: {
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        destructive: values.on("destructive"),
        title: values.text("title"),
        confirm: values.text("confirm")
      }
    }),
  code: (values) => {
    const size = options({ size: values.text("size") }, { size: "default" })
    const variant = values.on("destructive") ? "{ variant: \"destructive\" }" : ""
    return `AlertDialog(h, {
  props: { open: model.open },
  onEmit: {
    RequestedOpen: () => Msg.Opened({ open: true }),
    RequestedClose: () => Msg.Opened({ open: false }),
    Settled: () => undefined
  },
  view: (alertDialog) =>
    h.div.children(
      alertDialog.trigger(h.button.class(buttonVariants(${variant === "" ? "{ variant: \"outline\" }" : variant}))).children(${JSON.stringify(values.text("confirm"))}),
      alertDialog.portal(h.div)?.children(
        AlertDialogBackdrop(h, alertDialog),
        AlertDialogViewport(h, alertDialog).children(
          AlertDialogPopup(h, alertDialog${size === "" ? "" : `, ${size}`}).children(
            AlertDialogHeader(h).children(
              AlertDialogTitle(h, alertDialog).children(${JSON.stringify(values.text("title"))}),
              AlertDialogDescription(h, alertDialog).children("Its pages and files go too. You can't undo this.")
            ),
            AlertDialogFooter(h).children(
              alertDialog.initialFocus(alertDialog.close(h.button.class(buttonVariants({ variant: "outline" })))).children("Cancel"),
              Button(h, { ${variant === "" ? "" : "variant: \"destructive\", "}onPress: Msg.Confirmed() }).children(${JSON.stringify(values.text("confirm"))})
            )
          )
        )
      )
    )
})`
  }
})
