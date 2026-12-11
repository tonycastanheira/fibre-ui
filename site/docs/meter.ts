import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A measurement within a known range that stands still while people look at it, such as storage used, seats taken or a battery level.",
    "Showing how close something is to a limit, with `level` turning the fill from the success colour to warning and then destructive.",
    "A single figure as a ring, such as a quota, with `MeterRing`."
  ],
  whenNotToUse: [
    { text: "A task moving toward done, such as an upload.", instead: "progress" },
    { text: "A figure that people set.", instead: "slider" },
    { text: "A dial with ranges marked on it.", instead: "gauge" },
    { text: "A number with a trend and a comparison.", instead: "stat-card" }
  ],
  usage: `
import { Meter } from "effect/ui/kit"
import { MeterIndicator, MeterLabel, MeterRoot, MeterTrack, MeterValue } from "#ui/meter"

// In the model: \`usedGb: Schema.Number\`.
Meter(h, {
  props: { value: model.usedGb, max: 16, valueText: \`\${model.usedGb} of 16 GB\` },
  view: (meter) =>
    MeterRoot(h, meter, { level: model.usedGb > 14 ? "high" : model.usedGb > 10 ? "medium" : "low" }).children(
      MeterLabel(h, meter).children("Storage"),
      MeterValue(h, meter),
      MeterTrack(h, meter).children(MeterIndicator(h, meter))
    )
})`,
  keyboard: [],
  accessibility: [
    "It takes no keys and can't be focused. A screen reader reaches it while reading the page.",
    "The root has `role=\"meter\"`, `aria-valuemin`, `aria-valuemax` and `aria-valuenow`, and is named by `MeterLabel`, so it's read as \"Storage, meter, 12 of 16 GB\".",
    "`valueText` is both the `aria-valuetext` and the text `MeterValue` shows. Without it, both are the percentage, such as \"75%\". Give units when a percentage isn't what people think in.",
    "`level` only changes the fill's colour, and that colour isn't announced. If being near the limit matters, say so in words too, in `valueText` or in text beside the meter.",
    "Without a `MeterLabel`, chain an `aria-label` on the root. The root always points `aria-labelledby` at the label's id.",
    "A meter isn't a live region: a changed value isn't announced. Announce a change that matters, such as running out of space, another way."
  ],
  motion: "The fill's width changes over 300ms when the value changes. The ring has no transition. With `prefers-reduced-motion: reduce`, `fibre-ui/tailwind.css` makes the change instant.",
  responsive: "The bar fills its container's width, with the label at the start and the value at the end above the track. The label takes the spare width, so a long label wraps before the value does. The track is 4px tall at `size: \"sm\"`, 8px by default and 12px at `lg`. `MeterRing` is a fixed 112px circle; resize it with `class`.",
  aiNotes: [
    "`props.value` is required. `min` and `max` default to 0 and 100.",
    "Work `level` out from the value in your view. The meter has no thresholds of its own.",
    "Leave `MeterValue` empty to show `valueText` or the percentage. Children you give it replace that text on screen only: `aria-valuetext` still comes from `valueText`, so keep the two saying the same.",
    "Put `MeterIndicator` inside `MeterTrack`. `MeterRing` replaces the root, track and indicator: put `MeterValue` and `MeterLabel` inside it.",
    "Use `progress`, not a meter, for anything that moves toward done."
  ],
  related: ["progress", "progress-ring", "gauge", "stat-card"],
  options: {
    MeterRoot: {
      size: "The track's height: `sm` is 4px, `md`, the default, 8px, and `lg` 12px.",
      level: "The fill's colour: `low` is the success colour, `medium` warning and `high` destructive. Left out, it's the brand colour."
    }
  }
} satisfies Doc
