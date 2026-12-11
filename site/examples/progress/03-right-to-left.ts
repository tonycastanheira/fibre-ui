import type { Html } from "effect/ui/html"
import { Progress } from "effect/ui/kit"
import { ProgressIndicator, ProgressLabel, ProgressRoot, ProgressTrack, ProgressValue } from "#ui/progress"

export const meta = { title: "Right to left", about: "In a `dir=\"rtl\"` layout the bar fills from the right, and the sliding indeterminate bar runs right to left." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.attr("dir", "rtl").attr("lang", "ar").class("grid w-full max-w-sm gap-5").children(
    Progress(h, {
      key: "progress-rtl-known",
      props: { value: 45 },
      view: (progress) =>
        ProgressRoot(h, progress).children(
          ProgressLabel(h, progress).children("جارٍ التحميل"),
          ProgressValue(h, progress),
          ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
        )
    }),
    Progress(h, {
      key: "progress-rtl-unknown",
      props: { value: null },
      view: (progress) =>
        ProgressRoot(h, progress, { size: "sm" }).children(
          ProgressLabel(h, progress).children("جارٍ التحقق"),
          ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
        )
    })
  )
