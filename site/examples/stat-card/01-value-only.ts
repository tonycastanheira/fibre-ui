import type { Html } from "effect/ui/html"
import { StatCard } from "#ui/stat-card"

export const meta = { title: "Value only", about: "Without a `change` the card shows just the number and its name, for figures with nothing to compare against." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid w-full max-w-lg gap-3 sm:grid-cols-3").children(
    StatCard(h, { label: "Beds", value: "32" }),
    StatCard(h, { label: "Staff on shift", value: "11" }),
    StatCard(h, { label: "Average stay", value: "4.2 days" })
  )
