import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "How far along something is, in a small square space, such as a profile's completeness or storage used.",
    "A count of steps done, said as \"7 of 10\" with `valueText`.",
    "Several measures side by side as small rings."
  ],
  whenNotToUse: [
    { text: "Progress in a wide space, or alongside a label in a row.", instead: "progress" },
    { text: "A value in a known range that isn't progress, such as a score.", instead: "meter" },
    { text: "A value against a target.", instead: "bullet-chart" },
    { text: "Work with no known end.", instead: "spinner" },
    { text: "A value as a dial with ranges.", instead: "gauge" }
  ],
  usage: `
import { ProgressRing } from "#ui/progress-ring"

ProgressRing(h, { label: "Storage used", value: model.storagePercent })

ProgressRing(h, {
  label: "Tasks done",
  value: model.done, // 7
  max: 10,
  valueText: \`\${model.done} of 10\`,
  size: "lg",
  tone: "success"
})`,
  keyboard: [],
  accessibility: [
    "It's a `progressbar` named by `label`, with `aria-valuemin` 0, `aria-valuemax` set to `max` and `aria-valuenow` set to `value`, so a screen reader says \"Storage used, progress bar, 72%\".",
    "`valueText` changes what is read and shown, such as \"7 of 10\". Without it, both are the percentage, rounded.",
    "The number inside the ring is hidden from screen readers, so it isn't read twice. At `size: \"sm\"` there's no number inside: put it in nearby text if sighted people need it.",
    "The ring's colour, set by `tone`, is not announced. If it means something, such as a warning, say so in the label or nearby text.",
    "It takes no keyboard input and isn't a Tab stop. It isn't a live region either: changes aren't announced until someone moves to it.",
    "`label` is required and not shown. Use the same words as any visible caption."
  ],
  motion: "When the value changes, the ring's arc grows or shrinks over the theme's slow duration, 300ms by default. With `prefers-reduced-motion: reduce`, it changes at once.",
  responsive: "It is a fixed size: 32px at `sm`, 48px at `md` and 72px at `lg`. It doesn't shrink on a narrow screen. Nothing in it is touched.",
  aiNotes: [
    "It has no words of its own, so there is no `labels` option: `label` and `valueText` are yours. Pass `locale` (a BCP 47 tag such as \"pt-BR\") to write the percentage for that language.",
    "`label` and `value` are required. `max` is 100 by default, so pass it when `value` is a count.",
    "The drawn share is held between 0 and `max`; `aria-valuenow` is `value` as given, so keep it in range.",
    "Keep `valueText` short at `md` size: it fits inside a 48px ring.",
    "Don't use it for a spinner: it needs a real value."
  ],
  related: ["progress", "meter", "gauge", "spinner", "bullet-chart"]
} satisfies Doc
