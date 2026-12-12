import type { Html } from "effect/ui/html"
import { StackedBarChart } from "#ui/stacked-bar-chart"

export const meta = {
  title: "Completion by group, as shares",
  about: "`percent: true` draws every group to 100%, so groups of different sizes compare. `labels.segment` adds the unit to the tooltip."
}

export default <Msg>(h: Html.H<Msg>) =>
  StackedBarChart(h, {
    label: "Onboarding completion by group",
    summary: "Night staff are furthest behind.",
    percent: true,
    categories: [
      { id: "day", label: "Day ward staff" },
      { id: "night", label: "Night ward staff" },
      { id: "theatre", label: "Theatre team" }
    ],
    series: [
      { id: "not-started", label: "Not started", values: [4, 18, 2] },
      { id: "in-progress", label: "In progress", values: [12, 20, 6] },
      { id: "done", label: "Done", values: [42, 14, 25] }
    ],
    labels: { segment: ({ category, percent, series, value }) => `${category}: ${series}, ${value} people, ${percent}` }
  })
