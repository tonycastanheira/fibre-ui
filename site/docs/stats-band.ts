import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Two to four headline numbers in a row on a landing page, such as customers, uptime and countries.",
    "A strip of facts about a product, each a number with what it counts."
  ],
  whenNotToUse: [
    { text: "A number on a dashboard with its change and trend.", instead: "stat-card" },
    { text: "Facts about one thing that aren't headline numbers.", instead: "description-list" },
    { text: "What a product does.", instead: "feature-grid" }
  ],
  usage: `
import { StatsBand } from "#ui/stats-band"

StatsBand(h, {
  stats: [
    { value: "10k", label: "Teams" },
    { value: "99.99%", label: "Uptime" },
    { value: "40", label: "Countries" }
  ]
})`,
  keyboard: [],
  accessibility: [
    "It's a description list. Each label is the term and its number the detail, so a screen reader reads \"Teams, 10k\": what it counts, then the number.",
    "On screen the number comes first and the label under it, a visual change only; the reading order stays label first.",
    "Write the value as people would say it. A screen reader reads \"10k\" as letters and numbers; \"10,000\" can be clearer.",
    "It takes no keyboard input and has nothing to focus."
  ],
  motion: "Nothing moves.",
  responsive: "Two columns below the `lg` breakpoint, so four stats make two rows; an odd last stat spans the whole second row rather than leaving a gap. From `lg` up all stats sit in one row of equal widths. Numbers are 30px; keep them short so they fit a half-width column on a phone.",
  aiNotes: [
    "`stats` is required. Each `label` must be unique: it keys the item.",
    "`value` is a string. Format the number yourself, with its unit.",
    "Two or four stats read best: with three, the third spans the second row on its own below `lg`.",
    "Don't put links or buttons in it."
  ],
  related: ["stat-card", "feature-grid", "hero", "logo-cloud", "description-list"]
} satisfies Doc
