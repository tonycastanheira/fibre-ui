import type { Html } from "effect/ui/html"
import { StatusDot } from "#ui/status-dot"

export const meta = { title: "A list of services", about: "Each service with its status in words. `pulse` marks the one that is changing now." }

export default <Msg>(h: Html.H<Msg>) =>
  h.dl.class("m-0 grid w-full max-w-xs grid-cols-[1fr_auto] gap-x-6 gap-y-2 text-[13px]").children(
    h.dt.children("Sign-in"),
    h.dd.class("m-0").children(StatusDot(h, { tone: "online", label: "Working" })),
    h.dt.children("Messages"),
    h.dd.class("m-0").children(StatusDot(h, { tone: "busy", label: "Down" })),
    h.dt.children("Reports"),
    h.dd.class("m-0").children(StatusDot(h, { tone: "brand", label: "Updating", pulse: true }))
  )
