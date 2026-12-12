import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { FileList, fileListFocusAfterRemove, type FileListItem } from "#ui/file-list"

export const meta = {
  title: "An upload queue",
  about: "Every state at once. Remove a row and focus moves to the next row's remove button; retry a failed one and it waits its turn again."
}

const start: ReadonlyArray<FileListItem> = [
  { id: "handbook", name: "Onboarding handbook.pdf", kind: "pdf", size: 2_400_000, state: "uploading", progress: 0.4 },
  { id: "rota", name: "Ward rota.docx", kind: "docx", size: 48_000, state: "processing", detail: "Reading page 12 of 30" },
  { id: "slides", name: "Induction slides.pptx", kind: "pptx", size: 9_100_000, state: "queued" },
  { id: "page", name: "Hand hygiene guidance", kind: "url", state: "ready" },
  { id: "scan", name: "Scanned consent form.png", kind: "image", size: 812_000, state: "failed", error: "The picture has no text we can read." }
]

// With no row left, focus goes to the note that says so, not to the page.
const Note = Html.ref("ExampleFileListNote", "p")

const Message = UiSchema.TaggedEnum({ Removed: { id: Schema.String }, Retried: { id: Schema.String } })

const Demo = Html.component({
  name: "ExampleFileListQueue",
  model: Schema.Struct({ removed: Schema.Array(Schema.String), retried: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ removed: [], retried: [] }),
  update: {
    Removed: ($, { id }) => {
      const shown = start.filter((item) => !$.model.removed.includes(item.id))
      const next = fileListFocusAfterRemove({ key: "example-queue", items: shown, id })
      const model = { ...$.model, removed: [...$.model.removed, id] }
      const ref = next ?? (model.removed.length === start.length ? Note.at("example-queue") : undefined)
      return ref === undefined ? model : $.set(model).run(HtmlCommand.Focus.make({ ref }).pipe(Command.asNoop))
    },
    Retried: ($, { id }) => ({ ...$.model, retried: [...$.model.retried, id] })
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-md gap-2").children(
      FileList(h, {
        key: "example-queue",
        label: "Sources",
        items: start
          .filter((item) => !model.removed.includes(item.id))
          .map((item) => (model.retried.includes(item.id) ? { ...item, state: "queued" as const, error: undefined } : item)),
        onRemove: (id) => Message.Removed({ id }),
        onRetry: (id) => Message.Retried({ id })
      }),
      model.removed.length === start.length
        ? h.p.ref(Note.at("example-queue")).attr("tabindex", "-1").class("m-0 text-[13px] text-muted-foreground focus:outline-none").children("Every file was removed.")
        : null
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "file-list-queue" })
