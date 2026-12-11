import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Attachment, Attachments } from "#ui/attachments"

export const meta = { title: "Removing files", about: "`onRemove` gets the file's `id`; drop it from your model. Each button is named for its file." }

const Msg = UiSchema.TaggedEnum({ Removed: { id: Schema.String } })

const Demo = Html.component({
  name: "ExampleAttachmentsRemove",
  model: Schema.Struct({ items: Schema.Array(Attachment) }),
  message: Msg
}).make({
  init: () => ({
    items: [
      { id: "a", name: "invoices-november.csv", size: 38_912, type: "text/csv", state: "ready" },
      { id: "b", name: "a-very-long-file-name-for-the-quarterly-budget-review.xlsx", size: 1_048_576, state: "uploading" },
      { id: "c", name: "scan.jpg", size: 9_437_184, type: "image/jpeg", state: "failed" }
    ]
  }),
  update: { Removed: ($, { id }) => ({ items: $.model.items.filter((item) => item.id !== id) }) },
  view: (h, model) =>
    model.items.length === 0
      ? h.p.class("m-0 text-[13px] text-muted-foreground").children("No files attached.")
      : Attachments(h, { items: model.items, onRemove: (id) => Msg.Removed({ id }) })
})

export default <M>(h: Html.H<M>) => Demo(h, { key: "attachments-remove" })
