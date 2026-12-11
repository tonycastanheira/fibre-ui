import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Badge, BadgeRemove } from "#ui/badge"

export const meta = {
  title: "Removable tags",
  about: "`BadgeRemove` adds a small button named after what it removes, such as \"Remove urgent\". Focus moves to the next tag's button, so it isn't lost with the removed one."
}

const Message = UiSchema.TaggedEnum({ Removed: { tag: Schema.String } })

// The removed button takes focus with it: these name where it goes next.
const RemoveButton = Html.ref("ExampleBadgeTagRemove", "button")
const TagList = Html.ref("ExampleBadgeTagList", "div")

const Tags = Html.component({ name: "ExampleBadgeTags", model: Schema.Struct({ tags: Schema.Array(Schema.String) }), message: Message }).make({
  init: () => ({ tags: ["urgent", "night shift", "cardiology"] }),
  update: {
    Removed: ($, { tag }) => {
      const index = $.model.tags.indexOf(tag)
      const tags = $.model.tags.filter((each) => each !== tag)
      const next = tags[Math.min(index, tags.length - 1)]
      return $.set({ tags }).run(
        HtmlCommand.Focus.make({ ref: next === undefined ? TagList : RemoveButton.at(next) }).pipe(Command.asNoop)
      )
    }
  },
  view: (h, model) =>
    h.div
      .ref(TagList)
      .attrs({ role: "group", "aria-label": "Tags", tabindex: "-1" })
      .class("flex flex-wrap items-center gap-2 text-[13px]")
      .children(
        model.tags.length === 0
          ? h.span.class("text-muted-foreground").children("No tags.")
          : model.tags.map((tag) =>
            Badge(h, { variant: "secondary" }).key(tag).children(
              tag,
              BadgeRemove(h, { label: `Remove ${tag}` }).ref(RemoveButton.at(tag)).on("click", Message.Removed({ tag }))
            )
          )
      )
})

export default <Msg>(h: Html.H<Msg>) => Tags(h, { key: "badge-removable-tags" })
