import type { Html } from "effect/ui/html"
import { Skeleton } from "#ui/skeleton"

export const meta = { title: "List rows", about: "One row per item that is coming, in its final shape. The list says it is busy with `aria-busy` and a status." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("w-full max-w-sm rounded-md border").attr("aria-busy", "true").children(
    h.span.class("sr-only").attr("role", "status").children("Loading the staff list"),
    ...["w-2/5", "w-1/2", "w-1/3", "w-3/5"].map((width) =>
      h.div.key(width).class("flex items-center gap-3 border-b p-3 last:border-b-0").children(
        Skeleton(h, { shape: "circle", class: "size-8" }),
        h.div.class("grid flex-1 gap-2").children(Skeleton(h, { shape: "text", class: width }), Skeleton(h, { shape: "text", class: "w-1/4" })),
        Skeleton(h, { class: "h-6 w-14" })
      )
    )
  )
