import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Each of several things split into the same few parts, such as completion per course in Not started, In progress and Done.",
    "Comparing how groups of different sizes split, with `percent` drawing each bar to 100%."
  ],
  whenNotToUse: [
    { text: "One total split into parts.", instead: "donut-chart" },
    { text: "Amounts side by side, not parts of a whole.", instead: "chart" },
    { text: "Change over time.", instead: "area-chart" },
    { text: "More than five parts per bar. Group the smallest first." }
  ],
  usage: `
import { StackedBarChart } from "#ui/stacked-bar-chart"

StackedBarChart(h, {
  label: "Course completion",
  categories: [
    { id: "induction", label: "Induction" },
    { id: "safeguarding", label: "Safeguarding" }
  ],
  series: [
    { id: "not-started", label: "Not started", values: [3, 14] },
    { id: "in-progress", label: "In progress", values: [11, 22] },
    { id: "done", label: "Done", values: [48, 19] }
  ]
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to the chart's parts, one Tab stop for them all, and shows the part's tooltip: \"Induction: Done, 48, 77%\". It comes back to the part last focused. The next Tab goes to \"Show data\", and with the table open, to the box the table scrolls in." },
    { keys: ["ArrowRight", "ArrowLeft"], action: "Horizontal bars: the next or previous part of the same bar. Vertical bars: the same part of the next or previous bar, or the nearest one." },
    { keys: ["ArrowDown", "ArrowUp"], action: "Horizontal bars: the same part of the next or previous bar, or the nearest one. Vertical bars: the part above or below in the same bar." },
    { keys: ["Home"], action: "The first part of the first bar." },
    { keys: ["End"], action: "The last part of the last bar." },
    { keys: ["Escape"], action: "Hides the tooltip of the focused or hovered part, and focus stays where it is. It shows again when focus or the pointer moves to another part." },
    { keys: ["Enter"], action: "Opens or closes the table under \"Show data\". `Space` does the same." }
  ],
  accessibility: [
    "It's a `figure` whose caption is the label and the summary. The drawing is one `img` named by both. With no `summary`, the summary says which parts each bar is split into.",
    "Each part is also an `img` laid over the drawing, named with its tooltip's text, so a screen reader hears \"Induction: Done, 48, 77%\" on it. The tooltip itself is hidden from screen readers, so nothing is read twice.",
    "The parts are one `group`, named \"<label>, parts\", with a roving Tab stop: only one part is in the Tab order, and the arrow keys move between the rest.",
    "The table under \"Show data\" has a row for each bar: each part's value and share, and the bar's total. It is the full record for anyone who can't read the picture.",
    "Parts differ by colour in the drawing, with a thin line in the card colour between them. The legend names each colour, and the tooltip and table use words, so colour is never the only way to tell them apart.",
    "Shares are rounded to whole percents, so a bar's shares may not add up to 100%.",
    "The tooltip shows on hover and focus and stays while either lasts. It can cover the bar's name above it, so Escape hides it without moving focus (WCAG 1.4.13)."
  ],
  motion: "The tooltip fades in over the theme's fast duration. With reduced motion it shows at once.",
  responsive: "The drawing scales with its card, and its text grows on a narrow one so it stays readable. Horizontal bars put each name on its own line above the bar, so long names have the full width. A tap on a part shows its tooltip, and a tap elsewhere hides it.",
  aiNotes: [
    "`label`, `categories` and `series` are required. Each series has one value per category, in the categories' order.",
    "Give every chart on a page its own `label`: it names the drawing and the table's box.",
    "Translate its text with `labels` (`stackedBarChartLabels` holds the English). `segment` writes the tooltip; it gets the `value` and `percent` already formatted, and `count` to choose a plural, such as \"42 people\".",
    "Pass `locale`, such as \"pt-BR\", to write the numbers and shares with `Intl.NumberFormat`, and to join the summary's list of parts with `Intl.ListFormat`.",
    "Up to five series take the theme's chart colours in order; more are left out. Missing and negative values count as zero, and parts of zero aren't drawn.",
    "Keep it horizontal for long names. `vertical` suits a few short ones."
  ],
  related: ["chart", "donut-chart", "area-chart", "progress"]
} satisfies Doc
