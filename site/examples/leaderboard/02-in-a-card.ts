import type { Html } from "effect/ui/html"
import { Leaderboard } from "#ui/leaderboard"

export const meta = { title: "In a card, with a visible heading", about: "Names only, no details, under a heading that matches the list's `label`." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid max-w-sm gap-3 rounded-lg border bg-card p-4").children(
    h.h4.class("m-0 text-sm font-semibold").children("Most read pages"),
    Leaderboard(h, {
      label: "Most read pages",
      entries: [
        { id: "handover", name: "Handover checklist", value: 1840 },
        { id: "rota", name: "Rota rules", value: 1210 },
        { id: "escalation", name: "Escalation guide", value: 980 },
        { id: "leave", name: "Leave policy", value: 410 }
      ]
    })
  )
