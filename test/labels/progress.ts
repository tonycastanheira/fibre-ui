import { Progress } from "effect/ui/kit"
import { ProgressIndicator, ProgressLabel, ProgressRoot, ProgressTrack, ProgressValue } from "../../ui/progress.ts"
import type { LabelFixture } from "./fixture.ts"

// The bar has no words of its own: its name is the caller's, and its value
// a percentage written for `locale`.
export default {
  component: "progress",
  english: {},
  view: (h) =>
    Progress(h, {
      props: { value: 40 },
      view: (progress) =>
        ProgressRoot(h, progress, { locale: "tr" }).children(
          ProgressLabel(h, progress).children("Lorem"),
          ProgressValue(h, progress, { locale: "tr" }),
          ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
        )
    })
} satisfies LabelFixture
