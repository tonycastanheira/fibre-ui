import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import type { Run } from "fibre-ui"
import { noticeOf, RunNotice } from "#ui/run-notice"
import { Shimmer } from "#ui/shimmer"

export const meta = { title: "From a failed run, with a retry", about: "`noticeOf(run)` makes the notice from the run's error; `onRetry` adds Try again to an error." }

const failed: Run.Run = { status: "failed", items: [], steps: [], interrupts: [], error: { message: "The model took too long to answer." } }

const Msg = UiSchema.TaggedEnum({ Retried: {} })

const Demo = Html.component({
  name: "ExampleRunNoticeRetry",
  model: Schema.Struct({ retrying: Schema.Boolean }),
  message: Msg
}).make({
  init: () => ({ retrying: false }),
  update: { Retried: () => ({ retrying: true }) },
  view: (h, model) => {
    const notice = noticeOf(failed)
    return model.retrying || notice === undefined
      ? Shimmer(h, { text: "Trying again…", class: "text-[13px]" })
      : RunNotice(h, { notice, onRetry: Msg.Retried(), class: "w-full max-w-lg" })
  }
})

export default <M>(h: Html.H<M>) => Demo(h, { key: "run-notice-retry" })
