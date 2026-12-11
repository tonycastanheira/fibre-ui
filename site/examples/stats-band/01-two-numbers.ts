import type { Html } from "effect/ui/html"
import { StatsBand } from "#ui/stats-band"

export const meta = { title: "Two numbers", about: "Two to four read best. Each `label` must be unique: it keys the item." }

export default <Msg>(h: Html.H<Msg>) =>
  StatsBand(h, {
    stats: [
      { value: "1,200", label: "Shifts filled last month" },
      { value: "4 min", label: "Median time to fill" }
    ],
    class: "w-full max-w-lg"
  })
