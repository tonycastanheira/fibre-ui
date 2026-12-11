import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "#ui/button"
import { Skeleton } from "#ui/skeleton"

export const meta = { title: "Loading, then loaded", about: "The skeleton takes the size of what replaces it, so nothing jumps when the content arrives." }

const Message = UiSchema.TaggedEnum({ Toggled: {} })

// A text skeleton is 12px tall; this margin makes it take the height of the
// line of text that replaces it.
const line = "my-[calc((1lh-0.75rem)/2)]"

const Demo = Html.component({ name: "ExampleSkeletonLoaded", model: Schema.Struct({ loading: Schema.Boolean }), message: Message }).make({
  init: () => ({ loading: true }),
  update: { Toggled: ($) => ({ loading: !$.model.loading }) },
  view: (h, model) =>
    h.div.class("grid w-full max-w-sm justify-items-start gap-3").children(
      h.div.class("grid w-full gap-2 rounded-md border bg-card p-4 text-[13px]").attr("aria-busy", model.loading ? "true" : "false").children(
        model.loading
          ? [Skeleton(h, { class: "h-5 w-1/2" }), Skeleton(h, { shape: "text", class: line }), Skeleton(h, { shape: "text", class: `${line} w-3/4` })]
          : [
            h.p.class("m-0 h-5 text-sm font-semibold").children("Ward 3 North"),
            h.p.class("m-0").children("14 of 16 shifts are covered."),
            h.p.class("m-0 text-muted-foreground").children("Updated an hour ago.")
          ]
      ),
      h.span.class("sr-only").attr("role", "status").children(model.loading ? "Loading the ward" : ""),
      Button(h, { variant: "outline", size: "sm", onPress: Message.Toggled() }).children(model.loading ? "Finish loading" : "Load again")
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "skeleton-loading-then-loaded" })
