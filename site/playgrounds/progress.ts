import { Progress } from "effect/ui/kit"
import { ProgressIndicator, ProgressLabel, ProgressRoot, type ProgressSize, ProgressTrack, ProgressValue, type ProgressVariant } from "#ui/progress"
import { options, playground } from "../playground.ts"

const variants: ReadonlyArray<ProgressVariant> = ["default", "success", "destructive"]
const sizes: ReadonlyArray<ProgressSize> = ["sm", "md", "lg"]
const values = ["0", "35", "70", "100"] as const

export default playground({
  name: "progress",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "default" },
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "md" },
    { kind: "choice", name: "value", label: "Value", options: values, initial: "35" },
    { kind: "toggle", name: "indeterminate", label: "Indeterminate", initial: false },
    { kind: "text", name: "label", label: "Label", initial: "Importing staff list" }
  ],
  render: (h, controls) =>
    h.div.class("w-72 max-w-full").children(
      Progress(h, {
        key: "progress-playground",
        props: { value: controls.on("indeterminate") ? null : Number(controls.text("value")) },
        view: (progress) =>
          ProgressRoot(h, progress, {
            variant: variants.find((each) => each === controls.text("variant")) ?? "default",
            size: sizes.find((each) => each === controls.text("size")) ?? "md"
          }).children(
            ProgressLabel(h, progress).children(controls.text("label")),
            ProgressValue(h, progress),
            ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
          )
      })
    ),
  code: (controls) => {
    const given = options({ variant: controls.text("variant"), size: controls.text("size") }, { variant: "default", size: "md" })
    return `Progress(h, {
  props: { value: ${controls.on("indeterminate") ? "null" : controls.text("value")} },
  view: (progress) =>
    ProgressRoot(h, progress${given === "" ? "" : `, ${given}`}).children(
      ProgressLabel(h, progress).children(${JSON.stringify(controls.text("label"))}),
      ProgressValue(h, progress),
      ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
    )
})`
  }
})
