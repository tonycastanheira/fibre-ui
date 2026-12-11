import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A small trend beside a number, such as signups this week next to the total.",
    "Many small series in a table's cells or a list, where the shape matters more than the values."
  ],
  whenNotToUse: [
    { text: "A chart people read values from, with axes and labels.", instead: "area-chart" },
    { text: "A number with its label, change and trend in a card.", instead: "stat-card" },
    { text: "One value against a range.", instead: "gauge" }
  ],
  usage: `
import { Sparkline } from "#ui/sparkline"

Sparkline(h, {
  label: "Signups this week",
  values: [140, 162, 158, 190, 210, 205, 219]
})

// As bars, in another colour, with your own words:
Sparkline(h, {
  label: "Errors this week",
  values: model.errors,
  kind: "bars",
  color: "var(--chart-4)",
  summary: "down from 30 to 12"
})`,
  keyboard: [],
  accessibility: [
    "It takes no keyboard input and is not a Tab stop.",
    "It is an `img` whose name is `label` and a summary in words, worked out from the series: \"Signups this week: from 140 to 219, highest 219\". With no values, it says \"No data\".",
    "The worked-out summary uses the raw numbers, with no units or formatting. Pass `summary` when the numbers need a unit, or when the trend is what matters, such as \"down from 30 to 12\".",
    "The shape carries no other meaning, so it doesn't rely on colour. Keep the number it sits beside in text, where everyone can read it.",
    "Use a theme chart colour for `color`: in the starter themes they keep 3:1 against the background. A light custom colour can make the line hard to see."
  ],
  motion: "Nothing moves.",
  responsive: "It is a fixed size, 96 by 28px unless you set `width` and `height`, and doesn't shrink with its container. The line may draw slightly past its edges, so leave a little room around it.",
  aiNotes: [
    "For another language pass `labels` (`noData`, and `summary` and `name`, functions taking an object) and `locale`, which writes the summary's numbers. `sparklineLabels` holds the English.",
    "`label` and `values` are required. Give `values` oldest first.",
    "The scale always starts at 0, or lower for negative values, so small changes in large numbers look flat. That is on purpose: it doesn't exaggerate.",
    "Set `width` and `height` in pixels, not with classes: they set the drawing's own size.",
    "Don't use it as the only place a number is shown; it has no axis or labels.",
    "The line ends in a dot at the latest value. Bars are drawn from 0, below it for negative values."
  ],
  related: ["stat-card", "area-chart", "chart", "gauge", "bullet-chart"]
} satisfies Doc
