import type { Html } from "effect/ui/html"
import { BulletChart } from "#ui/bullet-chart"

export const meta = { title: "A list of targets", about: "Several measures stacked in a card, without `ranges`, each a meter of its own." }

const goals = [
  { label: "Shifts filled", value: 92, target: 95 },
  { label: "Handovers on time", value: 81, target: 90 },
  { label: "Notes signed off", value: 98, target: 95 }
]

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid gap-4 rounded-lg border bg-card p-4").children(
    ...goals.map((goal) => BulletChart(h, { ...goal, max: 100, format: (value) => `${value}%` }))
  )
