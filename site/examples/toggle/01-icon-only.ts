import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Star } from "lucide"
import { Icon } from "#ui/icon"
import { Toggle } from "#ui/toggle"

export const meta = { title: "Icon only", about: "Name it with an `aria-label` that stays the same when pressed. An icon marked `data-fill` fills in while pressed." }

const Message = UiSchema.TaggedEnum({ Toggled: { pressed: Schema.Boolean } })

const Favourite = Html.component({
  name: "ExampleToggleFavourite",
  model: Schema.Struct({ starred: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ starred: true }),
  update: { Toggled: ($, { pressed }) => $.evolve({ starred: pressed }) },
  view: (h, model) =>
    Toggle(h, {
      variant: "outline",
      props: { pressed: model.starred },
      onToggle: ({ pressed }) => Message.Toggled({ pressed })
    }).attr("aria-label", "Favourite").children(
      Icon(h, { icon: Star }).attr("data-fill", "")
    )
})

export default <Msg>(h: Html.H<Msg>) => Favourite(h, { key: "toggle-icon-only" })
