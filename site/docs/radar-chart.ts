import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Comparing two or three profiles on the same few measures, all on one scale, such as plans rated out of 5.",
    "Showing the shape of strengths and gaps, where the overall pattern matters more than any one number."
  ],
  whenNotToUse: [
    { text: "Reading or comparing exact values, or measures on different scales.", instead: "chart" },
    { text: "One measure against a target.", instead: "bullet-chart" },
    { text: "A side-by-side list of features, with ticks and words.", instead: "comparison-table" }
  ],
  usage: `
import { RadarChart } from "#ui/radar-chart"

RadarChart(h, {
  title: "Plan ratings",
  summary: "Team leads on support; Hobby on price.",
  max: 5,
  axes: ["Price", "Speed", "Support", "Features", "Security"],
  series: [
    { key: "hobby", label: "Hobby", values: [5, 3, 2, 2, 3] },
    { key: "team", label: "Team", values: [3, 4, 5, 4, 4] }
  ]
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to \"Show data\". The drawing itself is not a Tab stop. With the table open, the next Tab stop is the box the table scrolls in, a `region` named \"<title>, data\", where the arrow keys scroll a long or wide table." },
    { keys: ["Enter"], action: "Opens or closes the table under \"Show data\". `Space` does the same." }
  ],
  accessibility: [
    "It's a `figure` whose caption is the title and the summary. The drawing is one `img` named by both, so a screen reader says \"Plan ratings. Team leads on support; Hobby on price., image\". Axis names and values in the drawing are not read.",
    "\"Show data\" opens a table with a row for each measure and a column for each series. Its caption, hidden on screen, is the title.",
    "Each series marks its points with its own shape, a circle, a square or a triangle, and the legend shows the same shapes, so series differ by more than colour. A fourth and fifth series repeat the circle and the square in other colours.",
    "The legend is hidden from screen readers; the table's column headers name the series instead.",
    "Write `summary` as the point of the chart, in words. It's the only part of the drawing a screen reader hears."
  ],
  motion: "Nothing moves.",
  responsive: "The drawing is centred, at most 448px wide, and shrinks with its card. Axis names stay 12px at any width, so on a phone keep them to a word each. The only thing to touch is \"Show data\".",
  aiNotes: [
    "Translate the words that open the table with `dataLabel`; the rest is yours. Pass `locale` (a BCP 47 tag such as \"pt-BR\") to write the table's numbers for that language, unless you pass `format`.",
    "`title`, `summary`, `axes`, `series` and `max` are required.",
    "Each series' `values` follow the order of `axes`. A missing value counts as zero.",
    "Values are drawn from zero to `max`; a value outside that is drawn at the centre or the edge, but the table shows it as given.",
    "Use three axes or more. Only the first five series are drawn.",
    "More than three series over each other is hard to read. Use two or three."
  ],
  related: ["chart", "bullet-chart", "scatter-chart", "comparison-table"]
} satisfies Doc
