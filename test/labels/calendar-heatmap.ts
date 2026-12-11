import { CalendarHeatmap, calendarHeatmapLabels } from "../../ui/calendar-heatmap.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "calendar-heatmap",
  english: calendarHeatmapLabels,
  view: (h, labels) =>
    CalendarHeatmap(h, {
      title: "Entregas",
      summary: "Mais em março.",
      days: [{ date: "2026-03-02", value: 4 }, { date: "2026-03-10", value: 9 }],
      from: "2026-03-01",
      to: "2026-03-31",
      locale: "pt-BR",
      labels
    })
} satisfies LabelFixture
