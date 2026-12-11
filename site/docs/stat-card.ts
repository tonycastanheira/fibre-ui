import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A headline number on a dashboard, with how it changed since the last period.",
    "A row of three or four key numbers, such as revenue, sign-ups and churn.",
    "A number where a fall is good news, such as errors, with `good: \"down\"`."
  ],
  whenNotToUse: [
    { text: "A row of figures across a marketing page.", instead: "stats-band" },
    { text: "How a number changed over time, as a line.", instead: "sparkline" },
    { text: "Progress towards a target.", instead: "progress" },
    { text: "Several facts about one thing, each with a name.", instead: "description-list" }
  ],
  usage: `
import { StatCard } from "#ui/stat-card"

StatCard(h, {
  label: "Open issues",
  value: "4",
  change: "-2",
  trend: "down",
  good: "down",
  period: "this week"
})`,
  keyboard: [],
  accessibility: [
    "It takes no keys of its own and has nothing to focus.",
    "It is a `group` named by `label`, then reads the label, the value and the change, so a screen reader says \"Open issues, group, Open issues, 4, Down: -2, this week\". The label is heard twice.",
    "The change starts with a hidden word, \"Up\", \"Down\" or \"No change\", so the direction is heard as well as seen. Pass `trendLabels` to translate them.",
    "The direction is shown by an arrow as well as colour: the theme's success colour when the change is good, its destructive colour when it is bad, muted when flat. The arrow is hidden from screen readers; the word is read instead.",
    "Write `value` and `change` as they should be read, with units, such as \"€12,400\" and \"+8%\"."
  ],
  motion: "Nothing moves.",
  responsive: "The card fills the width it's given; put several in a grid that wraps. The change and the period wrap under each other on a narrow card. The value is large, so keep it short, or it wraps.",
  aiNotes: [
    "For another language pass `labels: { up, down, flat }`, the words read before the change. `statCardLabels` holds the English; `trendLabels` still works and wins over it.",
    "`label` and `value` are required, and both are text: format the number yourself.",
    "`trend` sets the arrow and the colour; it doesn't read `change`. Pass both, and keep them in agreement.",
    "Without `change` there is no trend line, whatever `trend` says.",
    "Pass `good: \"down\"` for numbers where less is better, such as errors or costs, so a fall shows in the success colour.",
    "Don't use it as a link or a button; it can't take focus. Put a link beside or under it."
  ],
  related: ["stats-band", "sparkline", "card", "description-list", "leaderboard"]
} satisfies Doc
