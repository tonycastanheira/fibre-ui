import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Comparing amounts across a few categories or periods, as grouped bars.",
    "Showing how up to five series change over time, as lines.",
    "Building a chart of your own that should share the same frame: `ChartFigure`, `gridLines`, `axisTicks`, `marker` and `niceMax` are exported for that."
  ],
  whenNotToUse: [
    { text: "Totals stacked over time, where the area under the line matters.", instead: "area-chart" },
    { text: "Parts of a whole.", instead: "donut-chart" },
    { text: "Two measures plotted against each other.", instead: "scatter-chart" },
    { text: "A trend inline with text or in a table cell, with no axes.", instead: "sparkline" },
    { text: "One number against a target.", instead: "bullet-chart" },
    { text: "Exact numbers people need to look up or compare closely.", instead: "table" }
  ],
  usage: `
import { Chart } from "#ui/chart"

Chart(h, {
  title: "Weekly downloads",
  summary: "npm downloads rose every week; JSR grew more slowly.",
  kind: "bar",
  series: [
    { key: "npm", label: "npm" },
    { key: "jsr", label: "JSR" }
  ],
  data: [
    { label: "W1", values: { npm: 120, jsr: 30 } },
    { label: "W2", values: { npm: 165, jsr: 42 } },
    { label: "W3", values: { npm: 210, jsr: 54 } }
  ]
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to \"Show data\". The drawing itself is not a Tab stop. With the table open, the next Tab stop is the box the table scrolls in, a `region` named \"<title>, data\", where the arrow keys scroll a long or wide table." },
    { keys: ["Enter"], action: "On \"Show data\", opens or closes the table. `Space` does the same. This is the browser's own `<details>` behaviour." }
  ],
  accessibility: [
    "It's a `figure` whose caption is the `title` and the `summary`. The drawing is one `img`, named \"<title>. <summary>\", so a screen reader hears the point of the chart in a sentence, not a list of shapes.",
    "\"Show data\" is a native `<details>` that opens the same numbers as a table, with the series as column headers and each point's label as a row header. That serves everyone who can't read the picture, not only screen reader users.",
    "Lines mark their points with a circle, a square and a triangle in turn, and the legend uses the same shapes, so series differ by more than colour. Bars differ by colour and by their order in each group, which the legend follows.",
    "The legend is hidden from screen readers, which get the table instead.",
    "The table's top-left corner, over the row labels, is blank on screen; a screen reader hears the chart's title there, so no column header is empty.",
    "Write `summary` as the one thing the chart shows, such as the trend. \"A bar chart of downloads\" tells no one anything.",
    "The colours are the theme's five chart colours. Check them against the card background in each of your themes if you change them."
  ],
  motion: "Nothing moves. New data redraws the chart at once.",
  responsive: "The drawing scales to the figure's width, keeping its shape: 640 by 240 viewBox units by default. When the figure is under 448px wide, its axis labels are drawn 1.8 times larger so they stay about 9px on a phone; keep point labels short, or use fewer points on a narrow screen, so they don't collide. The table scrolls after 288px of height, and sideways when its columns don't fit. \"Show data\" is a text control 24px tall.",
  aiNotes: [
    "Translate the frame's text with `labels` (`chartLabels` holds the English: \"Show data\" and the table's region name). Pass `locale`, such as \"pt-BR\", to write the numbers with `Intl.NumberFormat` in that language; `format` still wins. `ChartFigure` takes `labels` too, for a chart of your own.",
    "`title`, `summary`, `kind`, `series` and `data` are required.",
    "Every point's `values` is keyed by each series' `key`. A missing value is drawn as zero, so don't leave gaps you mean as \"no data\".",
    "Values start at zero; negative values are drawn at zero. The axis top is rounded up to 1, 2 or 5 times a power of ten, with gridlines at its quarters when it is 2 times one and at its fifths otherwise, so every label is a round number. `axisTicks` gives those values for a chart of your own.",
    "Only the first five series are drawn: there are five chart colours.",
    "Pass `format` for units, such as a currency. It writes both the axis labels and the table.",
    "For a chart of your own, wrap it in `ChartFigure` so it gets the same caption, image name and data table."
  ],
  related: ["area-chart", "donut-chart", "scatter-chart", "sparkline", "bullet-chart", "table"]
} satisfies Doc
