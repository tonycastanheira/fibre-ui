import type { Html } from "effect/ui/html"
import { Spinner } from "#ui/spinner"

export const meta = { title: "Loading a panel", about: "A large spinner in the space the content will fill, named for what is loading. Mark the panel `aria-busy` until it arrives." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.attr("aria-busy", "true").class("grid h-40 w-full max-w-sm place-items-center rounded-lg border bg-card").children(
    Spinner(h, { size: "xl", variant: "muted", label: "Loading the ward list" })
  )
