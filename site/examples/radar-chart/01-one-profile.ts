import type { Html } from "effect/ui/html"
import { RadarChart } from "#ui/radar-chart"

export const meta = { title: "One profile", about: "A single series shows where one thing is strong and weak, here a team's skills out of 10." }

export default <Msg>(h: Html.H<Msg>) =>
  RadarChart(h, {
    title: "Team skills",
    summary: "Strong on triage and handover; training is the gap.",
    max: 10,
    axes: ["Triage", "Handover", "Records", "Training", "Rostering"],
    series: [{ key: "team", label: "Night team", values: [9, 8, 6, 3, 7] }]
  })
