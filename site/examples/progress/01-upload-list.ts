import type { Html } from "effect/ui/html"
import { Progress } from "effect/ui/kit"
import { ProgressIndicator, ProgressLabel, ProgressRoot, ProgressTrack, ProgressValue, type ProgressVariant } from "#ui/progress"

export const meta = { title: "A list of uploads", about: "Small bars, one a file. A finished or failed upload changes its `variant` and its label, so the outcome is in words too." }

const uploads: ReadonlyArray<{ readonly label: string; readonly value: number; readonly variant: ProgressVariant; readonly valueText?: string }> = [
  { label: "Uploaded rota-march.xlsx", value: 100, variant: "success" },
  { label: "Uploading ward-audit.pdf", value: 62, variant: "default" },
  { label: "Couldn't upload scan.tiff", value: 30, variant: "destructive", valueText: "Failed" }
]

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid w-full max-w-sm gap-4").children(
    ...uploads.map((upload) =>
      Progress(h, {
        key: `progress-uploads-${upload.label}`,
        props: { value: upload.value, valueText: upload.valueText },
        view: (progress) =>
          ProgressRoot(h, progress, { size: "sm", variant: upload.variant }).children(
            ProgressLabel(h, progress).children(upload.label),
            ProgressValue(h, progress),
            ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
          )
      })
    )
  )
