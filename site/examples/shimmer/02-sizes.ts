import type { Html } from "effect/ui/html"
import { Shimmer } from "#ui/shimmer"

export const meta = { title: "Sizes", about: "It takes the size of the text around it; pass `class` to set one." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid justify-items-start gap-3").children(
    Shimmer(h, { text: "Searching…", class: "text-xs" }),
    Shimmer(h, { text: "Drafting the handover…", class: "text-sm" }),
    Shimmer(h, { text: "Building your report", class: "text-xl font-semibold" })
  )
