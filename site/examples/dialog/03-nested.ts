import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Dialog } from "effect/ui/kit"
import { buttonVariants } from "#ui/button"
import { DialogBackdrop, DialogDescription, DialogFooter, DialogHeader, DialogPopup, DialogTitle, DialogViewport } from "#ui/dialog"

export const meta = { title: "A dialog over a dialog", about: "A `Dialog` drawn inside another's popup is nested: the outer one steps back, and Escape closes only the inner one." }

const Message = UiSchema.TaggedEnum({ Outer: { open: Schema.Boolean }, Inner: { open: Schema.Boolean } })

const Demo = Html.component({
  name: "ExampleDialogNested",
  model: Schema.Struct({ outer: Schema.Boolean, inner: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ outer: false, inner: false }),
  update: {
    Outer: ($, { open }) => ({ outer: open, inner: open && $.model.inner }),
    Inner: ($, { open }) => ({ ...$.model, inner: open })
  },
  view: (h, model) =>
    Dialog(h, {
      key: "dialog-nested-outer",
      props: { open: model.outer },
      onEmit: { RequestedOpen: () => Message.Outer({ open: true }), RequestedClose: () => Message.Outer({ open: false }), Settled: () => undefined },
      view: (outer) =>
        h.div.children(
          outer.trigger(h.button.class(buttonVariants({ variant: "outline" }))).children("Share project"),
          outer.portal(h.div)?.children(
            DialogBackdrop(h, outer),
            DialogViewport(h, outer).children(
              DialogPopup(h, outer).children(
                DialogHeader(h).children(
                  DialogTitle(h, outer).children("Share project"),
                  DialogDescription(h, outer).children("Anyone with the link can view it.")
                ),
                DialogFooter(h).children(
                  Dialog(h, {
                    key: "dialog-nested-inner",
                    props: { open: model.inner },
                    onEmit: { RequestedOpen: () => Message.Inner({ open: true }), RequestedClose: () => Message.Inner({ open: false }), Settled: () => undefined },
                    view: (inner) =>
                      h.div.children(
                        inner.trigger(h.button.class(buttonVariants({ variant: "ghost" }))).children("Link settings"),
                        inner.portal(h.div)?.children(
                          DialogViewport(h, inner).children(
                            DialogPopup(h, inner, { size: "sm" }).children(
                              DialogHeader(h).children(DialogTitle(h, inner).children("Link settings")),
                              h.p.class("m-0 text-muted-foreground").children("The link stops working after 7 days."),
                              DialogFooter(h).children(inner.close(h.button.class(buttonVariants())).children("Done"))
                            )
                          )
                        )
                      )
                  }),
                  outer.close(h.button.class(buttonVariants())).children("Done")
                )
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "dialog-nested-demo" })
