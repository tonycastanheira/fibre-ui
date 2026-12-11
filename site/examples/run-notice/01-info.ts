import type { Html } from "effect/ui/html"
import { RunNotice } from "#ui/run-notice"

export const meta = { title: "Something to say", about: "`kind: \"info\"` is for the app's own news in the conversation, such as a change of model." }

export default <Msg>(h: Html.H<Msg>) =>
  RunNotice(h, {
    notice: { kind: "info", title: "Switched to the faster model", description: "Replies may be shorter until the usual one is back." },
    class: "w-full max-w-lg"
  })
