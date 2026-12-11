import type { Html } from "effect/ui/html"
import { ActivityFeed } from "#ui/activity-feed"

export const meta = { title: "What changed, under the line", about: "`content` can be any markup, such as the old and new value of a field." }

const change = <Msg>(h: Html.H<Msg>, from: string, to: string) =>
  h.p.class("m-0 flex flex-wrap items-center gap-2").children(
    h.del.class("text-muted-foreground").children(from),
    h.span.attr("aria-hidden", "true").children("→"),
    h.ins.class("font-medium no-underline").children(to)
  )

export default <Msg>(h: Html.H<Msg>) =>
  ActivityFeed(h, {
    label: "Changes to invoice 10301",
    items: [
      { id: "2", actor: "Priya", action: "changed the due date", time: "today", content: change(h, "1 December", "15 December") },
      { id: "1", actor: "Tom", action: "changed the status", time: "yesterday", content: change(h, "Draft", "Sent") }
    ]
  })
