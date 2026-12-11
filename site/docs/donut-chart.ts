import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "How one total splits into two to five parts, such as customers by plan.",
    "A breakdown where the total itself is worth showing, in the middle of the ring."
  ],
  whenNotToUse: [
    { text: "Comparing parts precisely, or more than five of them.", instead: "chart" },
    { text: "Change over time.", instead: "area-chart" },
    { text: "One number against a target or a limit.", instead: "progress-ring" },
    { text: "Steps that people drop out of, one after another.", instead: "funnel-chart" }
  ],
  usage: `
import { DonutChart } from "#ui/donut-chart"

DonutChart(h, {
  title: "Customers by plan",
  summary: "Over half are on Team.",
  totalLabel: "Customers",
  slices: [
    { label: "Team", value: 540 },
    { label: "Hobby", value: 310 },
    { label: "Company", value: 120 }
  ]
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to \"Show data\". The ring itself is not a Tab stop. With the table open, the next Tab stop is the box the table scrolls in, a `region` named \"<title>, data\", where the arrow keys scroll a long or wide table." },
    { keys: ["Enter"], action: "Opens or closes the table under \"Show data\". `Space` does the same." }
  ],
  accessibility: [
    "It's a `figure` whose caption is the title and the summary. The ring is one `img` named by both, so a screen reader says \"Customers by plan. Over half are on Team., image\". The total in the hole is part of the image and isn't read on its own.",
    "The legend under the ring gives each part's name, number and share in words, so nobody has to match colours to read it. It's hidden from screen readers, who get the same in the table under \"Show data\": a row for each part, with its value and share.",
    "Slices and the legend are in the same order, largest first, clockwise from the top. In the ring, slices differ only by colour, with a thin line in the card colour between them; the legend's words carry the meaning.",
    "Shares are rounded to whole percents, so they may not add up to 100%.",
    "Write `summary` as the point of the chart, in words. It's the only part of the drawing a screen reader hears."
  ],
  motion: "Nothing moves.",
  responsive: "The ring is centred and at most 224px wide, and shrinks with its card. The legend is one column under it, so it fits a phone. The only thing to touch is \"Show data\".",
  aiNotes: [
    "Translate its text with `labels` (`donutChartLabels` holds the English: \"Total\", \"Other\", the table's headers and \"Show data\"). Pass `locale`, such as \"pt-BR\", to write the numbers and shares with `Intl.NumberFormat` in that language; `format` still wins for the numbers.",
    "`title`, `summary` and `slices` are required.",
    "Slices are sorted largest first, and ones with a value of zero or less are left out. Don't rely on the order you pass.",
    "With more than five slices, the four largest are kept and the rest are added up as \"Other\" (`otherLabel`).",
    "`hole: 0` draws a pie, with no total in the middle. Keep `hole` between 0 and 1.",
    "`format` is used for the total too, so use it for units or currency."
  ],
  related: ["chart", "funnel-chart", "progress-ring", "gauge", "meter"]
} satisfies Doc
