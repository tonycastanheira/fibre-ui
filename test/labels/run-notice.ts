import { RunNotice } from "../../ui/run-notice.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// Its words are its options: the notice's own title (from `noticeOf(run, { failed, stopped })`) and `retryLabel`.
export default {
  component: "run-notice",
  english: { retry: "Try again", failed: "Something went wrong", stopped: "Stopped" },
  view: (h, labels) =>
    h.div.children(
      RunNotice(h, { notice: { kind: "error", title: labels.failed, description: "Timeout" }, onRetry: noop, retryLabel: labels.retry }),
      RunNotice(h, { notice: { kind: "stopped", title: labels.stopped } })
    )
} satisfies LabelFixture
