import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "One number against a target, such as sales against quota or tickets closed against a goal.",
    "Several such measures stacked in a small space, where a gauge each would take too much room.",
    "Showing whether a value is poor, fair or good, with shaded ranges behind the bar."
  ],
  whenNotToUse: [
    { text: "A value within a known range with no target, such as disk used.", instead: "meter" },
    { text: "How far a task has got.", instead: "progress" },
    { text: "One headline number on a dashboard card.", instead: "stat-card" },
    { text: "A single value as a dial.", instead: "gauge" },
    { text: "Values across categories or over time.", instead: "chart" }
  ],
  usage: `
import { BulletChart } from "#ui/bullet-chart"

BulletChart(h, {
  label: "Sales this quarter",
  value: model.sales, // 72
  target: 80,
  max: 100,
  ranges: [50, 75], // poor up to 50, fair up to 75, good to max
  format: (value) => \`€\${value}k\`
})`,
  keyboard: [],
  accessibility: [
    "The bar is a `meter` named by `label`, with `aria-valuemin` 0, `aria-valuemax` set to `max` and `aria-valuenow` set to `value`.",
    "Its value text names the target too, such as \"€72k, target €80k\", so a screen reader hears the whole comparison and the target line isn't the only way to know it.",
    "The visible label and numbers above the bar are hidden from screen readers, so they aren't read twice.",
    "The value is a dark bar and the target a brand-coloured line across it, different in shape as well as colour. The ranges are shades of grey, darkest nearest zero, and are not announced: if they matter, say what they mean in nearby text.",
    "In right-to-left text the bar fills from the right, and the target line is measured from the right too.",
    "It takes no keyboard input and isn't a Tab stop.",
    "Use `format` to write the numbers as people say them, with units. Use `targetLabel` to translate the word \"target\"."
  ],
  motion: "Nothing moves. A new value redraws the bar at once.",
  responsive: "It fills the width it's given, so it works at any width. The label and numbers sit on one line and wrap if there isn't room. The bar is 16px tall. Nothing in it is touched.",
  aiNotes: [
    "Pass `labels` to translate the target's words, starting from `bulletChartLabels`: both are functions given numbers already formatted. Pass `locale` (such as `\"pt-BR\"`) to write the numbers for that language.",
    "`label`, `value`, `target` and `max` are required. Values above `max` or below zero are drawn at the end of the bar but read out as they are.",
    "`ranges` are the ends of each band except the last, which runs to `max`, so `[50, 75]` makes three bands, darkest first. It shades up to four bands.",
    "Pass `format` with the units, such as a currency. Without it the numbers use `Intl.NumberFormat` in `locale`.",
    "Don't use it for progress through a task: use `progress`."
  ],
  related: ["meter", "progress", "gauge", "stat-card", "chart"]
} satisfies Doc
