import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { FileDrop } from "effect/ui/kit"
import { FileDropHint, FileDropTitle, FileDropTrigger, FileDropZone } from "#ui/file-drop"
import { PdfViewer } from "#ui/pdf-viewer"
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url"

export const meta = { title: "A file the person picks", about: "Shows a PDF from the person's own computer; the file never leaves the browser. `URL.createObjectURL` gives the viewer an address for it." }

const Message = UiSchema.TaggedEnum({ Picked: { url: Schema.String, name: Schema.String }, Rejected: {} })

const Demo = Html.component({
  name: "ExamplePdfPicker",
  model: Schema.Struct({ url: Schema.String, name: Schema.String, refused: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ url: "", name: "", refused: false }),
  update: {
    // A real app revokes the old address with `URL.revokeObjectURL` once it's done with it.
    Picked: (_, { name, url }) => ({ url, name, refused: false }),
    Rejected: ($) => ({ ...$.model, refused: true })
  },
  view: (h, model) =>
    h.div.class("grid w-full gap-3").children(
      FileDrop(h, {
        props: { accept: ["application/pdf"] },
        onEmit: {
          Picked: ({ files }) => {
            const file = files[0]
            return file === undefined ? undefined : Message.Picked({ url: URL.createObjectURL(file), name: file.name })
          },
          Rejected: () => Message.Rejected()
        },
        view: (fileDrop) =>
          FileDropZone(h, fileDrop, { class: "py-4" }).children(
            FileDropTitle(h).children("Drop a PDF, or ", FileDropTrigger(h, fileDrop).children("choose one")),
            FileDropHint(h).children("It opens here, and isn't uploaded.")
          )
      }),
      model.refused ? h.p.attr("role", "alert").class("m-0 text-[13px] text-destructive").children("That isn't a PDF.") : "",
      model.url === ""
        ? ""
        : PdfViewer(h, { key: "pdf-picked", props: { src: model.url, workerSrc, label: model.name, class: "h-96 w-full" } })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "pdf-picker" })
