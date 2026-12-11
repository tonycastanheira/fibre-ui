import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Attachment, Attachments, attachmentOf } from "#ui/attachments"
import { ChatComposer } from "#ui/chat-composer"

export const meta = { title: "With attachments", about: "`onFiles` adds an attach button and takes pasted files; show them above the field with `attachments`." }

const Msg = UiSchema.TaggedEnum({
  Typed: { value: Schema.String },
  Sent: {},
  Attached: { files: Schema.Array(Schema.instanceOf(File)) },
  Removed: { id: Schema.String }
})

const Demo = Html.component({
  name: "ExampleChatComposerFiles",
  model: Schema.Struct({ draft: Schema.String, files: Schema.Array(Attachment), added: Schema.Number }),
  message: Msg
}).make({
  init: () => ({ draft: "", files: [{ id: "f0", name: "discharge-notes.pdf", size: 96_256, state: "ready" }], added: 1 }),
  update: {
    Typed: ($, { value }) => ({ ...$.model, draft: value }),
    Sent: ($) => ({ ...$.model, draft: "", files: [] }),
    Attached: ($, { files }) => ({
      ...$.model,
      files: [...$.model.files, ...files.map((file, index) => ({ ...attachmentOf(file, `f${$.model.added + index}`), state: "ready" as const }))],
      added: $.model.added + files.length
    }),
    Removed: ($, { id }) => ({ ...$.model, files: $.model.files.filter((file) => file.id !== id) })
  },
  view: (h, model) =>
    ChatComposer(h, {
      key: "example-composer-files",
      value: model.draft,
      placeholder: "Ask about these files",
      onInput: (value) => Msg.Typed({ value }),
      onSend: Msg.Sent(),
      onFiles: (files) => Msg.Attached({ files }),
      accept: ".pdf,.csv,image/*",
      attachments: Attachments(h, { items: model.files, onRemove: (id) => Msg.Removed({ id }) }),
      class: "w-full max-w-lg"
    })
})

export default <M>(h: Html.H<M>) => Demo(h, { key: "chat-composer-files" })
