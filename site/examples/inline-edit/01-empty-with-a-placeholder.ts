import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { InlineEdit, inlineEditRefs } from "#ui/inline-edit"

export const meta = { title: "Empty, with a placeholder", about: "With no `value`, the `placeholder` invites the first edit. Saving an empty field leaves it empty again." }

const refs = inlineEditRefs("inline-edit-description")

const Message = UiSchema.TaggedEnum({ Edit: {}, Drafted: { value: Schema.String }, Save: {}, Leave: {}, Cancel: {} })

const Demo = Html.component({
  name: "ExampleInlineEditEmpty",
  model: Schema.Struct({ value: Schema.String, draft: Schema.String, editing: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ value: "", draft: "", editing: false }),
  update: {
    Edit: ($) => $.set({ ...$.model, editing: true, draft: $.model.value }).run(HtmlCommand.Focus.make({ ref: refs.field }).pipe(Command.asNoop)),
    Drafted: ($, { value }) => ({ ...$.model, draft: value }),
    Save: ($) =>
      !$.model.editing ? $.model : $.set({ ...$.model, editing: false, value: $.model.draft.trim() }).run(HtmlCommand.Focus.make({ ref: refs.trigger }).pipe(Command.asNoop)),
    // Tab or a click elsewhere: save, and leave focus where it went.
    Leave: ($) => (!$.model.editing ? $.model : { ...$.model, editing: false, value: $.model.draft.trim() }),
    Cancel: ($) => $.set({ ...$.model, editing: false }).run(HtmlCommand.Focus.make({ ref: refs.trigger }).pipe(Command.asNoop))
  },
  view: (h, model) =>
    h.div.class("w-full max-w-80 text-[13px]").children(
      InlineEdit(h, {
        key: "inline-edit-description",
        label: "Description",
        placeholder: "Add a description",
        value: model.value,
        editing: model.editing,
        draft: model.draft,
        onEdit: Message.Edit(),
        onDraft: (value) => Message.Drafted({ value }),
        onSave: Message.Save(),
        onLeave: Message.Leave(),
        onCancel: Message.Cancel()
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "inline-edit-empty" })
