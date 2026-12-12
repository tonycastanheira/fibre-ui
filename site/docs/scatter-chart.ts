import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Showing how two numbers move together across many items, such as page weight and load time.",
    "Spotting outliers and clusters, with points grouped by kind."
  ],
  whenNotToUse: [
    { text: "One number over time.", instead: "area-chart" },
    { text: "Comparing a few categories on one number.", instead: "chart" },
    { text: "Values for every pair of two sets of labels, such as days and hours.", instead: "heatmap" },
    { text: "Values below zero: they're drawn at zero." }
  ],
  usage: `
import { ScatterChart } from "#ui/scatter-chart"

ScatterChart(h, {
  title: "Page weight and load time",
  summary: "Heavier pages load slower; the docs are lightest.",
  xLabel: "Weight (kB)",
  yLabel: "Load (ms)",
  points: [
    { label: "Home", x: 180, y: 900, group: "Marketing" },
    { label: "Install", x: 60, y: 380, group: "Docs" },
    { label: "Dashboard", x: 320, y: 1600, group: "App" }
  ]
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to \"Show data\". The points are not Tab stops. With the table open, the next Tab stop is the box the table scrolls in, a `region` named \"<title>, data\", where the arrow keys scroll a long or wide table." },
    { keys: ["Enter"], action: "Opens or closes the table under \"Show data\". `Space` does the same." }
  ],
  accessibility: [
    "It's a `figure` whose caption is the title and the summary. The drawing is one `img` named by both, so a screen reader hears the title and summary, not the points.",
    "\"Show data\" opens a table with a row for every point, headed by its `label`, then its group (when there are groups), its x and its y, under `xLabel` and `yLabel`.",
    "Each group marks its points with its own shape, a circle, a square or a triangle, and the legend shows the same shapes, so groups differ by more than colour. A fourth and fifth group repeat the circle and the square in other colours.",
    "The legend is shown only when points have groups, and is hidden from screen readers; the table's Group column says the same.",
    "Points don't respond to hover or focus. Anything a reader needs about a point is in the table."
  ],
  motion: "Nothing moves.",
  responsive: "The drawing scales to the width of its card and keeps its proportions, so on a phone points draw at roughly half size and close points cover each other; the tick labels stay 12px at any width, and the axes' names are text above and below the drawing. The table lists every point. The only thing to touch is \"Show data\".",
  aiNotes: [
    "For another language pass `labels: { showData, group }` and `locale`, such as \"pt-BR\", which writes the axis and table numbers. `scatterChartLabels` holds the English. A `format` of your own wins over `locale`.",
    "`title`, `summary`, `points`, `xLabel` and `yLabel` are required. Put the unit in the axis labels.",
    "Give every point a `label`: it heads the point's row in the table.",
    "Values below zero are drawn at zero, though the table shows them as given.",
    "Groups are taken in the order they first appear. Only five get a colour each; points in later groups are drawn like the first group's. Points without a `group` count as one of the five, in the order they first appear, and get no legend entry; every legend entry matches its points' colour and shape.",
    "`height` is in SVG units against a width of 640, not in pixels."
  ],
  related: ["chart", "radar-chart", "area-chart", "heatmap"]
} satisfies Doc
