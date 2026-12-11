import type { Html } from "effect/ui/html"
import { Leaderboard } from "#ui/leaderboard"

export const meta = { title: "Top three", about: "`limit` shows only the top of a longer list, and `format` writes each number with its unit." }

export default <Msg>(h: Html.H<Msg>) =>
  Leaderboard(h, {
    label: "Wards with most training hours",
    limit: 3,
    format: (value) => `${value} h`,
    entries: [
      { id: "ward-a", name: "Ward A", value: 128, detail: "Cardiology" },
      { id: "ward-b", name: "Ward B", value: 96, detail: "Surgery" },
      { id: "ward-c", name: "Ward C", value: 142, detail: "Paediatrics" },
      { id: "ward-d", name: "Ward D", value: 75, detail: "Oncology" },
      { id: "ward-e", name: "Ward E", value: 60, detail: "Maternity" }
    ]
  })
