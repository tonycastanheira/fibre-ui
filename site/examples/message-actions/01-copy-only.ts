import type { Html } from "effect/ui/html"
import { MessageActions } from "#ui/message-actions"

export const meta = { title: "Copy only", about: "Leave out `onRegenerate` and `onFeedback` and only the copy button is left, such as for an older reply." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid gap-1 text-[14px]").children(
    h.p.class("m-0").children("Ward 4 has three free beds as of 14:00."),
    MessageActions(h, { key: "example-actions-copy", text: "Ward 4 has three free beds as of 14:00." })
  )
