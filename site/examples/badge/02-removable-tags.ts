import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Badge, BadgeRemove } from "#ui/badge"

export const meta = { title: "Removable tags", about: "`BadgeRemove` adds a small button named after what it removes, such as \"Remove urgent\"." }

const Message = UiSchema.TaggedEnum({ Removed: { tag: Schema.String } })

const Tags = Html.component({ name: "ExampleBadgeTags", model: Schema.Struct({ tags: Schema.Array(Schema.String) }), message: Message }).make({
  init: () => ({ tags: ["urgent", "night shift", "cardiology"] }),
  update: { Removed: ($, { tag }) => $.evolve({ tags: $.model.tags.filter((each) => each !== tag) }) },
  view: (h, model) =>
    h.div.class("flex flex-wrap items-center gap-2 text-[13px]").children(
      model.tags.length === 0
        ? h.span.class("text-muted-foreground").children("No tags.")
        : model.tags.map((tag) =>
          Badge(h, { variant: "secondary" }).key(tag).children(
            tag,
            BadgeRemove(h, { label: `Remove ${tag}` }).on("click", Message.Removed({ tag }))
          )
        )
    )
})

export default <Msg>(h: Html.H<Msg>) => Tags(h, { key: "badge-removable-tags" })
