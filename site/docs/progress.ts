import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A task that takes more than a second or two and moves toward done, such as an upload, an import or an export.",
    "A task whose length is unknown, with `value: null`, so people can see it's still working.",
    "Steps through a longer process, such as \"3 of 5 files\", with `valueText`."
  ],
  whenNotToUse: [
    { text: "A measurement that stands still, such as storage used.", instead: "meter" },
    { text: "A short wait inside a button or beside a label.", instead: "spinner" },
    { text: "Content that is loading into a known layout.", instead: "skeleton" },
    { text: "Progress as a circle in a small space.", instead: "progress-ring" },
    { text: "Steps people move between, each with its own name.", instead: "stepper" }
  ],
  usage: `
import { Progress } from "effect/ui/kit"
import { ProgressIndicator, ProgressLabel, ProgressRoot, ProgressTrack, ProgressValue } from "#ui/progress"

// In the model: \`sent: Schema.NullOr(Schema.Number)\`, \`null\` until the size is known.
Progress(h, {
  props: { value: model.sent },
  view: (progress) =>
    ProgressRoot(h, progress, { variant: model.sent === 100 ? "success" : "default" }).children(
      ProgressLabel(h, progress).children(model.sent === 100 ? "Uploaded report.pdf" : "Uploading report.pdf"),
      ProgressValue(h, progress),
      ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
    )
})`,
  keyboard: [],
  accessibility: [
    "It takes no keys and can't be focused.",
    "The root has `role=\"progressbar\"`, `aria-valuemin`, `aria-valuemax` and `aria-valuenow`, and is named by `ProgressLabel`, so it's read as \"Uploading report.pdf, progress bar, 40%\".",
    "While `value` is `null`, `aria-valuenow` is left out, so a screen reader knows the progress is unknown.",
    "`valueText` sets both `aria-valuetext` and the text `ProgressValue` shows, such as \"3 of 5 files\". Without it, both are the rounded percentage.",
    "A progress bar isn't a live region: a screen reader doesn't hear it move. Announce the end, or a failure, yourself, such as in a toast or a `role=\"status\"` element.",
    "`variant: \"success\"` and `\"destructive\"` only change the fill's colour. Change the label too, as in \"Uploaded\" or \"Upload failed\", so the outcome is in words.",
    "Without a `ProgressLabel`, chain an `aria-label` on the root."
  ],
  motion: "The fill's width changes over 300ms as the value moves. While indeterminate, a bar 40% of the track's width slides across it every 1.4 seconds, without end, from the start side to the end side in either direction. With `prefers-reduced-motion: reduce`, the width change is instant and the indeterminate bar stands still at the start of the track. Keep a visible label that says the task is under way.",
  responsive: "The bar fills its container's width, with the label at the start and the value at the end above the track. The label takes the spare width, so a long label wraps before the value does. The track is 4px tall at `size: \"sm\"`, 8px by default and 12px at `lg`.",
  aiNotes: [
    "It has no words of its own, so there is no `labels` option. Pass `locale` (a BCP 47 tag such as \"pt-BR\") to `ProgressRoot` and `ProgressValue` to write the percentage for that language; a `valueText` of your own is kept.",
    "`props.value` is required: a number, or `null` while the amount is unknown. `min` and `max` default to 0 and 100.",
    "Leave `ProgressValue` empty to show `valueText` or the percentage.",
    "Put `ProgressIndicator` inside `ProgressTrack`.",
    "Use `variant` for the outcome once the task ends, and change the label to match.",
    "Use `meter`, not progress, for a figure that doesn't move toward done.",
    "Don't show a progress bar for a task that takes under a second. It flashes and is gone."
  ],
  related: ["meter", "progress-ring", "spinner", "skeleton", "toast"]
} satisfies Doc
