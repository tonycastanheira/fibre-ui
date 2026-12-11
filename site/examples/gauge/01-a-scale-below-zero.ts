import type { Html } from "effect/ui/html"
import { Gauge } from "#ui/gauge"

export const meta = { title: "A scale below zero", about: "`min` starts the scale anywhere, such as a score from −100 to 100, and the bands name where it sits." }

export default <Msg>(h: Html.H<Msg>) =>
  Gauge(h, {
    label: "Net promoter score",
    value: 38,
    min: -100,
    max: 100,
    bands: [
      { to: 0, label: "Needs work", color: "var(--chart-5)" },
      { to: 50, label: "Good", color: "var(--chart-3)" },
      { to: 100, label: "Excellent", color: "var(--chart-2)" }
    ]
  })
