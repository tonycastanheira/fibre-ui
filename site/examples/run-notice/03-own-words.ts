import type { Html } from "effect/ui/html"
import type { Run } from "fibre-ui"
import { noticeOf, RunNotice } from "#ui/run-notice"

export const meta = { title: "Stopped, in your words", about: "`noticeOf(run, labels)` takes the titles for a stopped or failed run, such as to translate them." }

const stopped: Run.Run = { status: "cancelled", items: [], steps: [], interrupts: [] }

export default <Msg>(h: Html.H<Msg>) => {
  const notice = noticeOf(stopped, { stopped: "You stopped this reply" })
  return notice === undefined ? "" : RunNotice(h, { notice, class: "w-full max-w-lg" })
}
