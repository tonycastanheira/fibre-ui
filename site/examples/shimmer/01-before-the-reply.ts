import type { Html } from "effect/ui/html"
import { Shimmer } from "#ui/shimmer"

export const meta = { title: "Where the reply will be", about: "Put it where the first words will land, in the reply's size. Say what's happening to screen readers with `ChatAnnouncer`." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid w-full max-w-lg gap-4 text-[14px]").children(
    h.p.class("m-0 ml-auto w-fit rounded-lg bg-brand-wash px-3 py-2").children("Summarise this week's incidents"),
    Shimmer(h, { text: "Reading 12 incident reports…" })
  )
