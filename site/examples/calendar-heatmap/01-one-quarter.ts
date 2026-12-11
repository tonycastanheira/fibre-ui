import type { Html } from "effect/ui/html"
import { CalendarHeatmap } from "#ui/calendar-heatmap"

export const meta = { title: "One quarter, weeks from Sunday", about: "`from` and `to` set the run of days; `weekStartsOn: 0` and `locale` match a US calendar." }

export default <Msg>(h: Html.H<Msg>) =>
  CalendarHeatmap(h, {
    title: "Shifts worked",
    summary: "Busiest in the first half of February.",
    from: "2026-01-01",
    to: "2026-03-31",
    weekStartsOn: 0,
    locale: "en-US",
    days: Array.from({ length: 90 }, (_, index) => ({
      date: new Date(Date.UTC(2026, 0, 1 + index)).toISOString().slice(0, 10),
      value: index >= 31 && index < 46 ? 3 : index % 3 === 0 ? 1 : 0
    }))
  })
