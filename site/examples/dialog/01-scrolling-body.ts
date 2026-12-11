import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Dialog } from "effect/ui/kit"
import { buttonVariants } from "#ui/button"
import { DialogBackdrop, DialogBody, DialogFooter, DialogHeader, DialogPopup, DialogTitle, DialogViewport } from "#ui/dialog"

export const meta = { title: "Scrolling body", about: "Long content scrolls inside `DialogBody` with `scrollable: true`, so the title and the buttons stay in view." }

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const sections = ["Your account", "Your content", "Payments", "Ending the agreement", "Changes to these terms", "Contact"]

const Demo = Html.component({ name: "ExampleDialogScrollingBody", model: Schema.Struct({ open: Schema.Boolean }), message: Message }).make({
  init: () => ({ open: false }),
  update: { Opened: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Dialog(h, {
      key: "dialog-scrolling-body",
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div.children(
          dialog.trigger(h.button.class(buttonVariants({ variant: "outline" }))).children("Read the terms"),
          dialog.portal(h.div)?.children(
            DialogBackdrop(h, dialog),
            DialogViewport(h, dialog).children(
              DialogPopup(h, dialog, { size: "lg", class: "max-h-[32rem]" }).children(
                DialogHeader(h).children(DialogTitle(h, dialog).children("Terms of service")),
                DialogBody(h, { scrollable: true, label: "The terms" }).children(
                  ...sections.map((section) =>
                    h.div.key(section).class("grid gap-1").children(
                      h.p.class("m-0 font-medium").children(section),
                      h.p.class("m-0 text-muted-foreground").children(
                        "These terms say what you can expect from the service and what it expects from you. Read them in full before you agree."
                      )
                    )
                  )
                ),
                DialogFooter(h).children(
                  dialog.close(h.button.class(buttonVariants({ variant: "outline" }))).children("Decline"),
                  dialog.close(h.button.class(buttonVariants())).children("Agree")
                )
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "dialog-scrolling-body-demo" })
