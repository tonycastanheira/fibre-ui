import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A short ranked list, highest first, such as top customers, pages or contributors this month.",
    "Showing each entry's number with a bar, so the gap to the top is seen at a glance.",
    "A dashboard card with the top five or ten of a longer list, using `limit`."
  ],
  whenNotToUse: [
    { text: "Data people need to sort by other columns or page through.", instead: "table" },
    { text: "Comparing a handful of categories as a chart, with axes.", instead: "chart" },
    { text: "A list of people without a ranking.", instead: "team-grid" },
    { text: "One number with how it changed.", instead: "stat-card" }
  ],
  usage: `
import { Leaderboard } from "#ui/leaderboard"

Leaderboard(h, {
  label: "Top customers this month",
  format: (value) => \`€\${value.toLocaleString()}\`,
  limit: 5,
  entries: [
    { id: "c1", name: "Harbour & Co.", value: 12400, detail: "Lisbon" },
    { id: "c2", name: "North Mill", value: 9800, detail: "Porto" }
  ]
})`,
  keyboard: [],
  accessibility: [
    "It takes no keys of its own and has nothing to focus.",
    "It is an ordered list named by `label`. Each entry is read as \"Rank 1\", then the name, the detail and the number, as \"Rank\" is hidden text before each rank.",
    "Tied entries share a rank, as 1, 2, 3, 3: the hidden \"Rank\" words say this, while the list's own position, if a screen reader reads it, still counts 1 to 4.",
    "Every number is written out, so the bars behind the entries are extra and are hidden from screen readers.",
    "A picture has empty `alt`, and the initials shown without one are hidden, as the name is read next to them.",
    "The list hides its numbers with `list-style: none`, so it also carries `role=\"list\"`: without it, Safari's VoiceOver doesn't announce it as a list.",
    "`label` is not shown. Put a visible heading above the list with the same words."
  ],
  motion: "Nothing moves.",
  responsive: "Each entry is one row: rank, picture, name and number. On a narrow screen the name and detail shorten with an ellipsis rather than wrap, and the number keeps its full width. The bars scale with the width, and grow from the inline start, so from the right on a right-to-left page.",
  aiNotes: [
    "`label` and `entries` are required. Each entry needs a unique `id`, a `name` and a `value`.",
    "Entries are sorted highest first for you, then cut to `limit`. Don't use it for a list where lower is better.",
    "Bars are drawn against the top value, so the top entry's bar is always full, and they assume values of 0 or more. When the top value is 0 or less, no bars are drawn.",
    "Pass `format` for units or currency; it writes the numbers shown and read out.",
    "Names that are cut off with an ellipsis can't be read on screen in full: keep them short, or put the rest in `detail`.",
    "Pass `labels` to translate `rank`, a function of `{ rank }` that a screen reader hears, and `locale` so numbers and ranks are written for the reader's language. `leaderboardLabels` is the English default."
  ],
  related: ["table", "stat-card", "bullet-chart", "user-card"]
} satisfies Doc
