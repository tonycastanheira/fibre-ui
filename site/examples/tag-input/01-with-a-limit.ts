import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { TagInput, tagInputRef } from "#ui/tag-input"

export const meta = { title: "With a limit", about: "`max: 3` turns the field read-only at the limit, and `fullPlaceholder` says what to do next." }

const Message = UiSchema.TaggedEnum({ Drafted: { value: Schema.String }, Added: { tag: Schema.String }, Removed: { tag: Schema.String } })

const Demo = Html.component({
  name: "ExampleTagInputLimit",
  model: Schema.Struct({ tags: Schema.Array(Schema.String), draft: Schema.String }),
  message: Message
}).make({
  init: () => ({ tags: ["Urgent", "Billing"], draft: "" }),
  update: {
    Drafted: ($, { value }) => ({ ...$.model, draft: value }),
    Added: ($, { tag }) => ({ tags: [...$.model.tags, tag], draft: "" }),
    Removed: ($, { tag }) =>
      $.set({ ...$.model, tags: $.model.tags.filter((each) => each !== tag) })
        .run(HtmlCommand.Focus.make({ ref: tagInputRef("tag-input-limit") }).pipe(Command.asNoop))
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-80 gap-1.5 text-[13px]").children(
      TagInput(h, {
        key: "tag-input-limit",
        label: "Labels",
        placeholder: "Add a label",
        max: 3,
        fullPlaceholder: "Three labels at most",
        tags: model.tags,
        draft: model.draft,
        onDraft: (value) => Message.Drafted({ value }),
        onAdd: (tag) => Message.Added({ tag }),
        onRemove: (tag) => Message.Removed({ tag })
      }),
      h.p.class("m-0 text-muted-foreground").children(`${model.tags.length} of 3 labels`)
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "tag-input-limit" })
