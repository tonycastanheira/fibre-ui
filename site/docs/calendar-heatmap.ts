import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Daily counts over months or a year, where the pattern of busy and quiet days matters, such as commits or check-ins.",
    "Spotting a weekly rhythm, such as busy weekdays and quiet weekends, or a quiet month."
  ],
  whenNotToUse: [
    { text: "Values people need to read cell by cell, or a grid that isn't days.", instead: "heatmap" },
    { text: "A trend over a few weeks, where the shape of the line matters.", instead: "area-chart" },
    { text: "Picking a date.", instead: "calendar" }
  ],
  usage: `
import { CalendarHeatmap } from "#ui/calendar-heatmap"

// In the model: \`commits: ReadonlyArray<{ date: string; value: number }>\`,
// such as { date: "2026-03-02", value: 4 }. Days left out count as zero.
CalendarHeatmap(h, {
  title: "Commits",
  summary: "Steady through the spring, quiet in August.",
  from: "2026-01-05",
  to: "2026-12-06",
  days: model.commits
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the box the grid scrolls in, a `region` named \"<title>, chart\", where the arrow keys scroll it sideways when the card is narrower than the grid, then to \"Show data\". With the table open, the next Tab stop is the box the table scrolls in, a `region` named \"<title>, data\", where the arrow keys scroll a long or wide table." },
    { keys: ["Enter"], action: "Opens or closes the table under \"Show data\". `Space` does the same." }
  ],
  accessibility: [
    "It's a `figure` whose caption is the title and the summary. The grid is one `img` named by both, so a screen reader says \"Commits. Steady through the spring, quiet in August., image\". Days are not read one by one.",
    "\"Show data\" opens a table with a row for each month: its total, and its busiest day, written in `locale` such as \"Feb 3\", with that day's count. Single days are not in the table, so if people need a day's exact count, give it another way.",
    "In the grid a day's count is shown only by shade: five steps, from the muted colour for none to full `--chart-1`, with a key from \"Less\" to \"More\" (`lessLabel`, `moreLabel`) under the grid. The lighter steps are below 3:1 against the card, so the shade is a pattern, not a reading: the table carries the numbers in words. The key is hidden from screen readers.",
    "Month and weekday names come from `locale`, the browser's by default. Weekday names are shown on every other row, starting with the second.",
    "Write `summary` as what the grid shows, in words. It's the only part of the drawing a screen reader hears."
  ],
  motion: "Nothing moves.",
  responsive: "The grid fills its card but never shrinks below its own size, 11px squares with 12px labels: in a narrower card it scrolls sideways in a box that takes focus, so the arrow keys scroll it too. A year is about 53 columns, so on a phone show fewer months with `from` and `to`, or rely on the table. The only thing to touch is \"Show data\".",
  aiNotes: [
    "Pass `labels` to translate \"Less\", \"More\", \"Show data\" and the table's headings, starting from `calendarHeatmapLabels`, and `locale` for the month and weekday names and the numbers.",
    "`title`, `summary` and `days` are required.",
    "Dates are `YYYY-MM-DD` strings, read as UTC so a date is the same day wherever it's viewed. Don't pass times or `Date` objects.",
    "Without `from` and `to` the grid covers only the days given, from the first to the last. Pass both for a fixed range, such as a whole year.",
    "Shades are relative to the busiest day in range: that day is always the darkest.",
    "If a date appears twice in `days`, the last one wins. Add the counts up first.",
    "`weekStartsOn` is `1` (Monday, the default) or `0` (Sunday); nothing else."
  ],
  related: ["heatmap", "chart", "area-chart", "calendar"]
} satisfies Doc
