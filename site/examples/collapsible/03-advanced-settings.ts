import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Collapsible } from "effect/ui/kit"
import { CollapsiblePanel, CollapsibleRoot, CollapsibleTrigger } from "#ui/collapsible"
import { Input } from "#ui/input"

export const meta = { title: "Advanced settings in a form", about: "A `row` trigger hides fields most people leave alone. Fields in a closed panel still submit their values." }

const Message = UiSchema.TaggedEnum({ Toggled: { open: Schema.Boolean }, Typed: { value: Schema.String } })

const Demo = Html.component({
  name: "ExampleCollapsibleAdvancedSettings",
  model: Schema.Struct({ open: Schema.Boolean, slug: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, slug: "spring-rota" }),
  update: {
    Toggled: ($, { open }) => $.evolve({ open }),
    Typed: ($, { value }) => $.evolve({ slug: value })
  },
  view: (h, model) =>
    Collapsible(h, {
      key: "advanced",
      props: { open: model.open, keepMounted: true },
      onEmit: { Toggled: ({ open }) => Message.Toggled({ open }), Settled: () => undefined },
      view: (collapsible) =>
        CollapsibleRoot(h, collapsible, { class: "w-full max-w-sm rounded-lg border bg-card p-1.5" }).children(
          CollapsibleTrigger(h, collapsible).children("Advanced settings"),
          CollapsiblePanel(h, collapsible)?.children(
            h.div.class("grid gap-1.5 px-2.5 pt-2 pb-2.5 text-[13px]").children(
              h.label.attr("for", "collapsible-advanced-slug").class("font-medium").children("Web address"),
              Input(h, { props: { value: model.slug }, onUpdate: ({ value }) => Message.Typed({ value }) })
                .attr("id", "collapsible-advanced-slug")
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "collapsible-advanced-settings" })
