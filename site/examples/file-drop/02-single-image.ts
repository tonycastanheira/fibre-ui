import { ByteSize, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { FileDrop } from "effect/ui/kit"
import { FileDropHint, FileDropTitle, FileDropTrigger, FileDropZone } from "#ui/file-drop"

export const meta = { title: "One image, with errors", about: "Without `multiple`, a drop of several files is refused. Turn each `reason` into a sentence in an element with `role=\"alert\"`." }

const reasons: Record<string, string> = {
  "too-many-files": "Drop one image at a time.",
  "invalid-type": "That isn't an image. Use a PNG or JPEG.",
  "file-too-large": "That image is over 2 MiB."
}

const Message = UiSchema.TaggedEnum({ Picked: { name: Schema.String }, Rejected: { reason: Schema.String } })

const Demo = Html.component({ name: "ExampleFileDropImage", model: Schema.Struct({ file: Schema.NullOr(Schema.String), error: Schema.NullOr(Schema.String) }), message: Message }).make({
  init: () => ({ file: null, error: null }),
  update: {
    Picked: (_, { name }) => ({ file: name, error: null }),
    Rejected: ($, { reason }) => ({ file: $.model.file, error: reasons[reason] ?? "That file can't be used." })
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-sm gap-2").children(
      FileDrop(h, {
        props: { accept: ["image/png", "image/jpeg"], maxSize: ByteSize.mebibytes(2) },
        onEmit: { Picked: ({ files }) => Message.Picked({ name: files[0]?.name ?? "" }), Rejected: ({ reason }) => Message.Rejected({ reason }) },
        view: (fileDrop) =>
          FileDropZone(h, fileDrop, { class: "py-5" }).children(
            FileDropTitle(h).children(model.file ?? "Drop a ward photo, or ", model.file === null ? FileDropTrigger(h, fileDrop).children("choose an image") : ""),
            FileDropHint(h).children(model.file === null ? "PNG or JPEG, up to 2 MiB." : "Drop another image to replace it.")
          )
      }),
      model.error === null ? "" : h.p.attr("role", "alert").class("m-0 text-[13px] text-destructive").children(model.error)
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "file-drop-image" })
