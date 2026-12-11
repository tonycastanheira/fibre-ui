import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TagInput } from "#ui/tag-input"

export const meta = { title: "Disabled", about: "`disabled` keeps the tags in view but turns off the field and every remove button, such as while the form saves." }

const Message = UiSchema.TaggedEnum({ Drafted: { value: Schema.String }, Added: { tag: Schema.String }, Removed: { tag: Schema.String } })

const Demo = Html.component({
  name: "ExampleTagInputDisabled",
  model: Schema.Struct({ tags: Schema.Array(Schema.String), draft: Schema.String }),
  message: Message
}).make({
  init: () => ({ tags: ["Cardiology", "Night shift", "Agency"], draft: "" }),
  update: {
    Drafted: ($, { value }) => ({ ...$.model, draft: value }),
    Added: ($, { tag }) => ({ tags: [...$.model.tags, tag], draft: "" }),
    Removed: ($, { tag }) => ({ ...$.model, tags: $.model.tags.filter((each) => each !== tag) })
  },
  view: (h, model) =>
    TagInput(h, {
      label: "Skills",
      disabled: true,
      class: "max-w-80",
      tags: model.tags,
      draft: model.draft,
      onDraft: (value) => Message.Drafted({ value }),
      onAdd: (tag) => Message.Added({ tag }),
      onRemove: (tag) => Message.Removed({ tag })
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "tag-input-disabled" })
