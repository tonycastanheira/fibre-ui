import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "One number that people judge against a known range, such as a response time or a score out of 100.",
    "A value whose bands matter more than its exact figure, such as good, fair and slow."
  ],
  whenNotToUse: [
    { text: "A plain amount of something used, in a small space.", instead: "meter" },
    { text: "How far a task has got.", instead: "progress" },
    { text: "A value compared with a target, or several values side by side.", instead: "bullet-chart" },
    { text: "A number with its trend over time.", instead: "stat-card" }
  ],
  usage: `
import { Gauge } from "#ui/gauge"

Gauge(h, {
  label: "Response time",
  value: model.responseMs,
  max: 600,
  format: (value) => \`\${value} ms\`,
  bands: [
    { to: 200, label: "Good", color: "var(--chart-2)" },
    { to: 400, label: "Fair", color: "var(--chart-3)" },
    { to: 600, label: "Slow", color: "var(--chart-5)" }
  ]
})`,
  keyboard: [],
  accessibility: [
    "It takes no keyboard input and is not a Tab stop.",
    "It has `role=\"meter\"`, named by `label`, with `aria-valuemin`, `aria-valuemax` and `aria-valuenow`. `aria-valuetext` gives the value as `format` writes it and, with `bands`, the band's name, so a screen reader says \"Response time, 180 ms, Good\".",
    "The drawing and the visible number and label are `aria-hidden`, so nothing is read twice.",
    "The value's band is written in words under the number, such as \"Response time · Good\", so it never rests on the band's colour alone.",
    "Band colours are drawn at 85% opacity on the track. Use the theme's chart colours, which are made to tell apart, and keep the bands few."
  ],
  motion: "Nothing moves. When the value changes, the needle jumps to it.",
  responsive: "It is 192px wide whatever the screen, and sits inline, so several wrap onto new lines in a flex row. Keep the label short, as it is not cut.",
  aiNotes: [
    "`label`, `value` and `max` are required. `min` is 0 unless you set it. Any range works, including one narrower than 1, such as 0 to 0.5. When `max` isn't above `min`, a value at or past `min` fills the arc.",
    "Give `bands` in order, each `to` larger than the last, and end the last at `max`. A value above every band is named by the last one.",
    "Put the unit in `format`, not in `label`: \"Response time\" with `(value) => value + \" ms\"`.",
    "The needle stops at the ends of the scale, but `aria-valuenow` is the value as given. Keep `value` between `min` and `max`.",
    "Don't use a gauge for a value with no meaningful range; a number alone, or a `stat-card`, says more.",
    "Pass `labels` to translate how the value and a band are joined: `valueInBand`, given `{ value, band }`, and `labelInBand`, given `{ label, band }`. `gaugeLabels` is the English default. Pass `locale` so the default number is written for the reader's language."
  ],
  related: ["meter", "progress-ring", "bullet-chart", "stat-card", "sparkline"]
} satisfies Doc
