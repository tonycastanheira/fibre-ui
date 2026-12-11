import type { Html } from "effect/ui/html"
import { ProgressRing } from "#ui/progress-ring"

export const meta = { title: "Tones", about: "`tone` colours the ring to match what the number means; the number itself still says it." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex flex-wrap items-center gap-5").children(
    ProgressRing(h, { label: "Onboarding", value: 45 }),
    ProgressRing(h, { label: "Training done", value: 100, tone: "success" }),
    ProgressRing(h, { label: "Quota used", value: 82, tone: "warning" }),
    ProgressRing(h, { label: "Disk full", value: 97, tone: "destructive" })
  )
