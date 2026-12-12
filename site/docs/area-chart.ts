import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A trend over time for one to five series, where the amount under the line matters, such as visits or sessions.",
    "How a total splits into parts over time, with `stacked: true`, so the top edge is the total."
  ],
  whenNotToUse: [
    { text: "Comparing exact values between categories, or a trend where only the points matter.", instead: "chart" },
    { text: "A small trend inline, next to a number.", instead: "sparkline" },
    { text: "Parts of a whole at one moment.", instead: "donut-chart" },
    { text: "Values that can go below zero: they're drawn as zero, though the table lists them as they are." }
  ],
  usage: `
import { AreaChart } from "#ui/area-chart"

AreaChart(h, {
  title: "Sessions by device",
  summary: "Phones passed desktops in April.",
  stacked: true,
  series: [
    { key: "desktop", label: "Desktop" },
    { key: "phone", label: "Phone" }
  ],
  data: [
    { label: "Mar", values: { desktop: 410, phone: 400 } },
    { label: "Apr", values: { desktop: 400, phone: 470 } },
    { label: "May", values: { desktop: 395, phone: 520 } }
  ]
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to \"Show data\". The drawing itself is not a Tab stop. With the table open, the next Tab stop is the box the table scrolls in, a `region` named \"<title>, data\", where the arrow keys scroll a long or wide table." },
    { keys: ["Enter"], action: "Opens or closes the table under \"Show data\". `Space` does the same." }
  ],
  accessibility: [
    "It's a `figure` whose caption is the title and the summary.",
    "The drawing is one `img` named by the title and summary, so a screen reader says \"Sessions by device. Phones passed desktops in April., image\". The axes, gridlines and legend are not read.",
    "\"Show data\" opens a table of the same numbers: a row for each point, a column for each series, and a Total column when `stacked`. Its caption, hidden on screen, is the title. This is how screen reader users, and anyone who can't read the picture, get the numbers.",
    "Each series' line has its own dash pattern, and the legend's swatches match it, so series differ by more than colour. Colours are the theme's `--chart-1` to `--chart-5`.",
    "Write `summary` as the point of the chart, in words. It's the only part of the drawing a screen reader hears."
  ],
  motion: "Nothing moves.",
  responsive: "The drawing scales to the width of its card and keeps its 640-by-`height` proportions, so on a phone the drawing is about half size; its axis labels stay 12px at any width, in gutters beside the plot. Keep point labels short, such as month names, and keep to a dozen points or so. The legend wraps. The only thing to touch is \"Show data\".",
  aiNotes: [
    "Pass `labels` to translate \"Show data\" and \"Total\", starting from `areaChartLabels`, and `locale` (such as `\"pt-BR\"`) to write the numbers for that language. A `format` of your own replaces the number formatting.",
    "`title`, `summary`, `series` and `data` are required.",
    "Each `series.key` must be a key in the points' `values`. A missing value counts as zero.",
    "Only the first five series are drawn; any more are dropped without a warning.",
    "`height` is in SVG units against a width of 640, not in pixels.",
    "Don't leave the chart's point to colour or shape: say it in `summary`.",
    "Use `format` for units or currency, such as `(value) => value + \" ms\"`. It's used on the axis and in the table."
  ],
  related: ["chart", "sparkline", "donut-chart", "scatter-chart", "stat-card"]
} satisfies Doc
