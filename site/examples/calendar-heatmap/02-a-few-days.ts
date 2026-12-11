import type { Html } from "effect/ui/html"
import { CalendarHeatmap } from "#ui/calendar-heatmap"

export const meta = { title: "A few busy days", about: "Only days with a count are listed; the rest of the range counts as zero." }

export default <Msg>(h: Html.H<Msg>) =>
  CalendarHeatmap(h, {
    title: "Incidents reported",
    summary: "Four days with incidents in two months.",
    from: "2026-04-01",
    to: "2026-05-31",
    dataLabel: "Show incidents by month",
    days: [
      { date: "2026-04-03", value: 1 },
      { date: "2026-04-17", value: 3 },
      { date: "2026-05-08", value: 2 },
      { date: "2026-05-22", value: 1 }
    ]
  })
