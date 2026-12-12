import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "How many people make it through each step of a flow, such as visit, sign-up, trial, purchase.",
    "Showing where the biggest drop between two steps is, with the conversion written out."
  ],
  whenNotToUse: [
    { text: "Parts of one total that don't follow on from each other.", instead: "donut-chart" },
    { text: "One person's progress through the steps of a task.", instead: "stepper" },
    { text: "A trend over time.", instead: "area-chart" }
  ],
  usage: `
import { FunnelChart } from "#ui/funnel-chart"

FunnelChart(h, {
  title: "From visit to paid",
  summary: "Most drop off before signing up.",
  steps: [
    { label: "Visited", value: 12000 },
    { label: "Signed up", value: 1800 },
    { label: "Paid", value: 240 }
  ]
})`,
  keyboard: [],
  accessibility: [
    "It's a `figure` captioned by the title and summary, and the steps are an ordered list. A screen reader says \"list, 3 items\", then each step's name, its number and \"15% of the step before\". No table is needed.",
    "The bars are hidden from screen readers: every number they show is also written out.",
    "Bars take the theme's chart colours in turn; colour means nothing beyond telling one step from the next.",
    "A bar is never narrower than 1% of the track, so a tiny step still shows, and never wider than the track: a step larger than the first fills it. A negative or non-numeric value draws the shortest bar.",
    "It takes no keyboard input and has nothing to focus."
  ],
  motion: "Nothing moves.",
  responsive: "It's as wide as its container. Each step's name and number share a line and wrap onto two when there's no room. Bars are 24px tall at any width. There is nothing to touch.",
  aiNotes: [
    "`title` and `steps` are required. Unlike the other charts, `summary` is optional, but say the point in it when there is one.",
    "Pass steps from first to last. Each bar's width is its share of the first step, so the first should be the largest.",
    "Step labels may repeat: the list is keyed by each step's place.",
    "The conversion is rounded to a whole percent, and left out when the step before is zero.",
    "Translate the conversion's words with `fromPreviousLabel`, which gets the percentage, such as \"15%\".",
    "Translate the conversion's words with `labels.fromPrevious`, a function of `{ percent }` such as \"15%\" (`fromPreviousLabel` still works). `funnelChartLabels` is the English default. Pass `locale` so the numbers and percentages are written for the reader's language."
  ],
  related: ["chart", "donut-chart", "stepper", "progress"]
} satisfies Doc
