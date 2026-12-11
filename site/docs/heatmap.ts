import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Numbers along two categories at once, where the pattern matters more than each value, such as sign-ups by weekday and hour.",
    "Spotting the busiest and quietest combinations in a small grid, up to a few dozen columns.",
    "A chart that must also work as a table, read cell by cell."
  ],
  whenNotToUse: [
    { text: "Activity by day over months, laid out as a calendar.", instead: "calendar-heatmap" },
    { text: "How one number changes over time.", instead: "area-chart" },
    { text: "Exact values people need to compare or sort.", instead: "table" },
    { text: "Two numbers per item, to see how they relate.", instead: "scatter-chart" }
  ],
  usage: `
import { Heatmap } from "#ui/heatmap"

Heatmap(h, {
  title: "Sign-ups by day and time",
  summary: "Busiest on weekday mornings.",
  rows: ["Mon", "Tue", "Wed"],
  columns: ["9:00", "12:00", "15:00"],
  // One array per row, one number per column.
  values: [[14, 9, 8], [16, 11, 9], [15, 10, 9]]
})`,
  keyboard: [],
  accessibility: [
    "It takes no keys of its own. The box the grid scrolls in is a `region` named by `title` (or `scrollLabel`), and a Tab stop, so keyboard users can focus it and scroll a wide grid sideways with the arrow keys. It is a Tab stop even when every column fits.",
    "It is a `figure` with the title and summary as its `figcaption`, holding a real `table`: column headings have `scope=\"col\"` and row headings `scope=\"row\"`, so a screen reader reads each cell's row and column as it moves through the table.",
    "The table also has the title as a hidden `caption`, so it is named when reached by table navigation. With the region named by the title too, some screen readers will say it more than once.",
    "Each cell shows its number on a small chip in the card's colour, so the number reads in every theme, whatever the shade behind it. The shade is never the only sign.",
    "With `showValues: false` the numbers are still read out but not shown, so on screen the shade is the only sign. Use it only for an overview where exact values don't matter, and say the pattern in `summary`.",
    "Write `summary` as the finding, such as \"Busiest on weekday mornings\": it is what most people need, and a screen reader hears it with the title, before the table."
  ],
  motion: "Nothing moves.",
  responsive: "The table fills its width; when the columns don't fit, it scrolls sideways inside its card. Cells are at least 32px wide and 32px tall. Row headings don't wrap.",
  aiNotes: [
    "`title`, `rows`, `columns` and `values` are required. `values` has one array per row, in the order of `rows`, each with one number per column; a missing number shows as 0.",
    "The shade runs from the smallest number, or 0 if all are positive, to the largest: 8% of the colour for the lowest, 100% for the highest.",
    "Pass `format` for units, such as `(v) => v + \"%\"`. It writes what is shown and what is read out.",
    "`color` takes any CSS colour, best a theme variable such as `var(--chart-2)`, so it follows the theme.",
    "Keep labels short: column headings sit above narrow cells.",
    "It adds no words of its own: every word comes from your options. Pass `locale` so the default numbers are written for the reader's language."
  ],
  related: ["calendar-heatmap", "table", "chart", "scatter-chart"]
} satisfies Doc
