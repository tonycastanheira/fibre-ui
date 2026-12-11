import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "#ui/button"
import { Skeleton } from "#ui/skeleton"

export const meta = { title: "Loading, then loaded", about: "The skeleton takes the size of what replaces it, so nothing jumps when the content arrives." }

const Message = UiSchema.TaggedEnum({ Toggled: {} })

const Demo = Html.component({ name: "ExampleSkeletonLoaded", model: Schema.Struct({ loading: Schema.Boolean }), message: Message }).make({
  init: () => ({ loading: true }),
  update: { Toggled: ($) => ({ loading: !$.model.loading }) },
  view: (h, model) =>
    h.div.class("grid w-full max-w-sm justify-items-start gap-3").children(
      h.div.class("grid w-full gap-2 rounded-md border bg-card p-4 text-[13px]").attr("aria-busy", model.loading ? "true" : "false").children(
        model.loading
          ? [Skeleton(h, { class: "h-5 w-1/2" }), Skeleton(h, { shape: "text" }), Skeleton(h, { shape: "text", class: "w-3/4" })]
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
