import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Collapsible } from "effect/ui/kit"
import { CollapsiblePanel, CollapsibleRoot, CollapsibleTrigger } from "#ui/collapsible"

export const meta = { title: "An icon trigger", about: "The `icon` trigger is a square button beside a title. It has no text, so give it an `aria-label`." }

const Message = UiSchema.TaggedEnum({ Toggled: { open: Schema.Boolean } })

const Demo = Html.component({
  name: "ExampleCollapsibleIconTrigger",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  update: { Toggled: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Collapsible(h, {
      key: "ward",
      props: { open: model.open },
      onEmit: { Toggled: ({ open }) => Message.Toggled({ open }), Settled: () => undefined },
      view: (collapsible) =>
        CollapsibleRoot(h, collapsible, { class: "w-full max-w-sm rounded-lg border bg-card p-3" }).children(
          h.div.class("flex items-center justify-between gap-2").children(
            h.div.class("grid text-[13px]").children(
              h.span.class("font-medium").children("Ward 4B"),
              h.span.class("text-muted-foreground").children("18 of 24 beds in use")
            ),
            CollapsibleTrigger(h, collapsible, { variant: "icon" }).attr("aria-label", "Ward 4B details").children(
              h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
                h.path.attrs({ d: model.open ? "M4 10l4-4 4 4" : "M4 6l4 4 4-4", fill: "none", stroke: "currentColor", "stroke-width": "1.5" })
              )
            )
          ),
          CollapsiblePanel(h, collapsible)?.children(
            h.p.class("m-0 pt-2 text-[13px] text-muted-foreground").children("Two discharges expected before noon. One bed held for theatre.")
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "collapsible-icon-trigger" })
