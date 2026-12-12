import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Comparing plans feature by feature on a pricing page.",
    "Any small grid of yes, no and short values across a few columns, grouped into sections."
  ],
  whenNotToUse: [
    { text: "Plan cards with a price and a button each.", instead: "pricing-table" },
    { text: "Data people sort, filter or page through.", instead: "table" },
    { text: "Facts about one thing.", instead: "description-list" }
  ],
  usage: `
import { ComparisonTable } from "#ui/comparison-table"

ComparisonTable(h, {
  caption: "What each plan includes",
  plans: ["Hobby", "Team", "Company"],
  highlight: 1,
  sections: [
    {
      title: "Basics",
      rows: [
        { feature: "Projects", values: ["1", "Unlimited", "Unlimited"] },
        { feature: "Storage", values: ["1 GB", "100 GB", "1 TB"] }
      ]
    },
    {
      title: "Security",
      rows: [
        { feature: "Single sign-on", values: [false, false, true] },
        { feature: "Audit log", values: [false, true, true] }
      ]
    }
  ]
})`,
  keyboard: [],
  accessibility: [
    "It's a real `table` with a caption, so a screen reader announces \"What each plan includes, table\" and lets people move cell by cell.",
    "The plans are column headers and the features row headers, and each section's title is a header over its group of rows. Moving across a row, a screen reader says the plan with each value: \"Team, Included\".",
    "A tick is read as \"Included\" and a dash as \"Not included\"; the symbols themselves are hidden. Change the words with `labels`.",
    "`highlight` tints a column, and its header says \"Team, Recommended\" to a screen reader. Change the word with `highlightLabel`. On screen the tint is the only sign, so if it matters, say which plan is recommended in visible text too.",
    "The caption is for screen readers and is not shown. Put a visible heading above the table too.",
    "The box it scrolls in is a `region` named by `caption`, and a Tab stop, so keyboard users can focus it and scroll sideways with the arrow keys. It is a Tab stop even when everything fits."
  ],
  motion: "Nothing moves.",
  responsive: "The table is at least 8rem wide for the features plus 6rem for each plan: 320px for two plans, 608px for five. On a narrower screen it scrolls sideways inside its border, and the feature column stays fixed at the inline start (the left, or the right on a right-to-left page) so each row keeps its name. Section titles stay in view at the start too.",
  aiNotes: [
    "Translate what a screen reader hears with `labels` (`comparisonTableLabels` holds the English): `yes`, `no` and `recommended`, a function of `{ plan }` that words the highlighted plan's whole header, such as \"Team, Recommended\". `highlightLabel` still wins over `recommended`.",
    "`caption`, `plans` and `sections` are required.",
    "Each row's `values` follows the order of `plans`. `true` and `false` draw a tick and a dash; a string is shown as it is. A missing value counts as `false`.",
    "`highlight` is an index into `plans`, starting at 0. `highlightLabel` is what a screen reader hears after that plan's name, \"Recommended\" by default.",
    "Keep values short. Don't put prices or buttons in it: use `pricing-table` for the cards above it."
  ],
  related: ["pricing-table", "table", "plan", "description-list"]
} satisfies Doc
