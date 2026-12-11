import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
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
      h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true", "data-fill": "", fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linejoin": "round" }).children(
        h.path.attr("d", "M8 1.8l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6z")
      )
    )
})

export default <Msg>(h: Html.H<Msg>) => Favourite(h, { key: "toggle-icon-only" })
