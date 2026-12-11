import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { InlineEdit, inlineEditRefs } from "#ui/inline-edit"

export const meta = { title: "Several fields", about: "Facts that each edit in place. Keep one `editing` field name in the model, and give each `InlineEdit` its own `key`." }

const fields = [{ id: "ward", label: "Ward" }, { id: "room", label: "Room" }, { id: "contact", label: "Contact" }] as const

const Message = UiSchema.TaggedEnum({ Edit: { id: Schema.String }, Drafted: { value: Schema.String }, Save: {}, Leave: {}, Cancel: {} })

const Demo = Html.component({
  name: "ExampleInlineEditSeveral",
  model: Schema.Struct({ values: Schema.Record(Schema.String, Schema.String), editing: Schema.NullOr(Schema.String), draft: Schema.String }),
  message: Message
}).make({
  init: () => ({ values: { ward: "Cardiology", room: "4B", contact: "Extension 2210" }, editing: null, draft: "" }),
  update: {
    Edit: ($, { id }) =>
      $.set({ ...$.model, editing: id, draft: $.model.values[id] ?? "" })
        .run(HtmlCommand.Focus.make({ ref: inlineEditRefs(`inline-edit-${id}`).field }).pipe(Command.asNoop))
        .run(HtmlCommand.Select.make({ ref: inlineEditRefs(`inline-edit-${id}`).field }).pipe(Command.asNoop)),
    Drafted: ($, { value }) => ({ ...$.model, draft: value }),
    Save: ($) => {
      const id = $.model.editing
      return id === null ? $.model : $.set({ values: { ...$.model.values, [id]: $.model.draft.trim() }, editing: null, draft: "" })
        .run(HtmlCommand.Focus.make({ ref: inlineEditRefs(`inline-edit-${id}`).trigger }).pipe(Command.asNoop))
    },
    // Tab or a click elsewhere: save, and leave focus where it went, such as on the next field.
    Leave: ($) => {
      const id = $.model.editing
      return id === null ? $.model : { values: { ...$.model.values, [id]: $.model.draft.trim() }, editing: null, draft: "" }
    },
    Cancel: ($) => {
      const id = $.model.editing
      return id === null ? $.model : $.set({ ...$.model, editing: null })
        .run(HtmlCommand.Focus.make({ ref: inlineEditRefs(`inline-edit-${id}`).trigger }).pipe(Command.asNoop))
    }
  },
  view: (h, model) =>
    h.dl.class("m-0 grid w-full max-w-sm grid-cols-[6rem_1fr] items-center gap-x-4 gap-y-1 text-[13px]").children(
      ...fields.flatMap((field) => [
        h.dt.class("text-muted-foreground").children(field.label),
        h.dd.class("m-0").children(
          InlineEdit(h, {
            key: `inline-edit-${field.id}`,
            label: field.label,
            value: model.values[field.id] ?? "",
            editing: model.editing === field.id,
            draft: model.draft,
            onEdit: Message.Edit({ id: field.id }),
            onDraft: (value) => Message.Drafted({ value }),
            onSave: Message.Save(),
            onLeave: Message.Leave(),
            onCancel: Message.Cancel()
          })
        )
      ])
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "inline-edit-several" })
