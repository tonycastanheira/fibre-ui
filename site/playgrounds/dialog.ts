import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Dialog, DialogDismissReason } from "effect/ui/kit"
import { buttonVariants } from "#ui/button"
import {
  DialogBackdrop,
  DialogBody,
  DialogCloseIcon,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  type DialogSize,
  DialogTitle,
  DialogViewport
} from "#ui/dialog"
import { options, playground } from "../playground.ts"

const sizes = ["sm", "default", "lg", "full"] as const satisfies ReadonlyArray<DialogSize>

const Message = UiSchema.TaggedEnum({
  Opened: {},
  Closed: { reason: DialogDismissReason }
})

const paragraphs = [
  "Members can see every page in the workspace and comment on them.",
  "Editors can also change pages, move them and add new ones.",
  "Admins can also invite people, change roles and remove members.",
  "Owners can also change billing and delete the workspace."
]

// The dialog is drawn in place, inside the frame, and stays open while the
// controls change: a press outside it or focus leaving it doesn't close it.
const Preview = Html.component({
  name: "PlaygroundDialogPreview",
  props: Schema.Struct({
    size: Schema.Literals(sizes),
    closeIcon: Schema.Boolean,
    scrollable: Schema.Boolean,
    title: Schema.String
  }),
  model: Schema.Struct({ open: Schema.Boolean, touched: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: true, touched: false }),
  update: {
    Opened: () => ({ open: true, touched: true }),
    Closed: ($, { reason }) => (reason === "outside-press" || reason === "focus-out" ? $.model : { ...$.model, open: false })
  },
  view: (h, model) =>
    h.div.class("relative h-96 w-full overflow-hidden rounded-md border bg-background").children(
      Dialog(h, {
        key: "playground-dialog",
        props: { open: model.open, topLayer: false, initialFocus: model.touched },
        onEmit: {
          RequestedOpen: () => Message.Opened(),
          RequestedClose: ({ reason }) => Message.Closed({ reason }),
          Settled: () => undefined
        },
        view: (dialog) =>
          h.div.class("grid h-full place-items-center").children(
            dialog.trigger(h.button.class(buttonVariants({ variant: "outline" }))).children("Open dialog"),
            dialog.portal(h.div)?.children(
              DialogBackdrop(h, dialog, { class: "absolute" }),
              DialogViewport(h, dialog, { size: h.props.size, class: "absolute" }).children(
                DialogPopup(h, dialog, { size: h.props.size }).children(
                  DialogHeader(h).children(
                    DialogTitle(h, dialog).children(h.props.title),
                    DialogDescription(h, dialog).children("What each role in the workspace can do.")
                  ),
                  DialogBody(h, { scrollable: h.props.scrollable, label: "The roles" }).children(
                    ...(h.props.scrollable ? [...paragraphs, ...paragraphs] : paragraphs.slice(0, 2)).map((text, index) =>
                      h.p.key(String(index)).class("m-0").children(text)
                    )
                  ),
                  DialogFooter(h).children(
                    dialog.close(h.button.class(buttonVariants({ variant: "outline" }))).children("Cancel"),
                    dialog.close(h.button.class(buttonVariants())).children("Got it")
                  ),
                  h.props.closeIcon ? DialogCloseIcon(h, dialog) : ""
                )
              )
            )
          )
      })
    )
})

export default playground({
  name: "dialog",
  controls: [
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "toggle", name: "scrollable", label: "Scrollable body", initial: false },
    { kind: "toggle", name: "closeIcon", label: "Close icon", initial: true },
    { kind: "text", name: "title", label: "Title", initial: "Workspace roles" }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "playground-dialog-preview",
      props: {
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        closeIcon: values.on("closeIcon"),
        scrollable: values.on("scrollable"),
        title: values.text("title")
      }
    }),
  code: (values) => {
    const size = options({ size: values.text("size") }, { size: "default" })
    const viewportSize = values.text("size") === "full" ? `, ${size}` : ""
    const body = options({ scrollable: values.on("scrollable"), label: values.on("scrollable") ? "The roles" : undefined })
    return `Dialog(h, {
  props: { open: model.open },
  onEmit: {
    RequestedOpen: () => Msg.Opened({ open: true }),
    RequestedClose: () => Msg.Opened({ open: false }),
    Settled: () => undefined
  },
  view: (dialog) =>
    h.div.children(
      dialog.trigger(h.button.class(buttonVariants({ variant: "outline" }))).children("Open dialog"),
      dialog.portal(h.div)?.children(
        DialogBackdrop(h, dialog),
        DialogViewport(h, dialog${viewportSize}).children(
          DialogPopup(h, dialog${size === "" ? "" : `, ${size}`}).children(
            DialogHeader(h).children(
              DialogTitle(h, dialog).children(${JSON.stringify(values.text("title"))}),
              DialogDescription(h, dialog).children("What each role in the workspace can do.")
            ),
            DialogBody(h${body === "" ? "" : `, ${body}`}).children(/* the content */),
            DialogFooter(h).children(
              dialog.close(h.button.class(buttonVariants({ variant: "outline" }))).children("Cancel"),
              dialog.close(h.button.class(buttonVariants())).children("Got it")
            )${values.on("closeIcon") ? ",\n            DialogCloseIcon(h, dialog)" : ""}
          )
        )
      )
    )
})`
  }
})
