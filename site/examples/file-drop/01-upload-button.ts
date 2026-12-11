import { ByteSize, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { FileDrop } from "effect/ui/kit"
import { FileDropButton } from "#ui/file-drop"

export const meta = { title: "Upload button", about: "`FileDropButton` is a compact control with a button's height that still takes a dropped file: better on touch screens than a link in a zone." }

const Message = UiSchema.TaggedEnum({ Picked: { name: Schema.String }, Rejected: {} })

const Demo = Html.component({ name: "ExampleFileDropButton", model: Schema.Struct({ file: Schema.NullOr(Schema.String), refused: Schema.Boolean }), message: Message }).make({
  init: () => ({ file: null, refused: false }),
  update: {
    Picked: (_, { name }) => ({ file: name, refused: false }),
    Rejected: ($) => ({ file: $.model.file, refused: true })
  },
  view: (h, model) =>
    h.div.class("flex flex-wrap items-center gap-3").children(
      FileDrop(h, {
        props: { accept: ["application/pdf"], maxSize: ByteSize.mebibytes(10) },
        onEmit: {
          Picked: ({ files }) => Message.Picked({ name: files[0]?.name ?? "" }),
          Rejected: () => Message.Rejected()
        },
        view: (fileDrop) => FileDropButton(h, fileDrop).children("Upload policy PDF")
      }),
      model.refused
        ? h.span.attr("role", "alert").class("text-[13px] text-destructive").children("Choose one PDF of 10 MiB or less.")
        : h.span.class("text-[13px] text-muted-foreground").children(model.file ?? "No file chosen")
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "file-drop-button" })
