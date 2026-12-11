import type { Html } from "effect/ui/html"
import { Progress } from "effect/ui/kit"
import { ProgressIndicator, ProgressLabel, ProgressRoot, ProgressTrack, ProgressValue } from "#ui/progress"

export const meta = { title: "Steps, not percent", about: "Set `max` to the number of steps and `valueText` to say where you are, such as \"Step 2 of 5\"." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("w-full max-w-sm").children(
    Progress(h, {
      props: { value: 2, max: 5, valueText: "Step 2 of 5" },
      view: (progress) =>
        ProgressRoot(h, progress, { size: "lg" }).children(
          ProgressLabel(h, progress).children("Onboarding"),
          ProgressValue(h, progress),
          ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
        )
    })
  )
