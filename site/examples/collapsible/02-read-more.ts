import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Collapsible } from "effect/ui/kit"
import { CollapsiblePanel, CollapsibleRoot, CollapsibleTrigger } from "#ui/collapsible"

export const meta = { title: "Read more", about: "The `link` trigger under a short summary shows the rest of a long text. Its label changes with the state." }

const Message = UiSchema.TaggedEnum({ Toggled: { open: Schema.Boolean } })

const Demo = Html.component({
  name: "ExampleCollapsibleReadMore",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  update: { Toggled: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Collapsible(h, {
      key: "release-notes",
      props: { open: model.open },
      onEmit: { Toggled: ({ open }) => Message.Toggled({ open }), Settled: () => undefined },
      view: (collapsible) =>
        CollapsibleRoot(h, collapsible, { class: "max-w-md gap-2 text-[13px]" }).children(
          h.p.class("m-0").children("This release makes search faster and adds keyboard shortcuts to the editor."),
          CollapsiblePanel(h, collapsible)?.children(
            h.p.class("m-0 pb-2 text-muted-foreground").children(
              "Search now answers in under 100ms on projects with ten thousand files. Press ? anywhere in the editor to see every shortcut."
            )
          ),
          CollapsibleTrigger(h, collapsible, { variant: "link" }).children(model.open ? "Read less" : "Read more")
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "collapsible-read-more" })
