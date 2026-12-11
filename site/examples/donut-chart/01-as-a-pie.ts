import type { Html } from "effect/ui/html"
import { DonutChart } from "#ui/donut-chart"

export const meta = { title: "As a pie", about: "`hole: 0` draws a pie. There is no total in the middle, so say it in the summary." }

export default <Msg>(h: Html.H<Msg>) =>
  DonutChart(h, {
    title: "Time spent by task",
    summary: "Of 40 hours, half went on patient care.",
    hole: 0,
    format: (value) => `${value} h`,
    slices: [{ label: "Patient care", value: 20 }, { label: "Notes", value: 9 }, { label: "Handover", value: 6 }, { label: "Training", value: 5 }]
  })
