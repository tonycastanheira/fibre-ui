import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Dialog } from "effect/ui/kit"
import { buttonVariants } from "#ui/button"
import {
  DialogBackdrop,
  DialogBody,
  DialogCloseIcon,
  DialogDescription,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogViewport
} from "#ui/dialog"

export const meta = { title: "Full screen", about: "`size: \"full\"` fills the screen, for a big editor or a preview. Pass the same size to `DialogViewport` to drop its margin." }

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const Demo = Html.component({ name: "ExampleDialogFullScreen", model: Schema.Struct({ open: Schema.Boolean }), message: Message }).make({
  init: () => ({ open: false }),
  update: { Opened: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Dialog(h, {
      key: "dialog-full-screen",
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div.children(
          dialog.trigger(h.button.class(buttonVariants({ variant: "outline" }))).children("Preview invoice"),
          dialog.portal(h.div)?.children(
            DialogBackdrop(h, dialog),
            DialogViewport(h, dialog, { size: "full" }).children(
              DialogPopup(h, dialog, { size: "full" }).children(
                DialogHeader(h).children(
                  DialogTitle(h, dialog).children("Invoice INV-2041"),
                  DialogDescription(h, dialog).children("As the customer will see it.")
                ),
                DialogBody(h, { class: "flex-1 place-items-center rounded-md border border-dashed text-muted-foreground" }).children(
                  "The invoice preview"
                ),
                DialogCloseIcon(h, dialog, { label: "Close the preview" })
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "dialog-full-screen-demo" })
