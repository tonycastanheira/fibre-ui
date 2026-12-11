import type { Html } from "effect/ui/html"
import { Sparkline } from "#ui/sparkline"

export const meta = { title: "Your own summary", about: "`summary` replaces the worked-out words, when the trend is better said another way." }

export default <Msg>(h: Html.H<Msg>) =>
  h.p.class("m-0 flex items-center gap-3 text-[13px]").children(
    h.span.children("Average wait ", h.strong.children("14 min")),
    Sparkline(h, {
      label: "Average wait this month",
      summary: "down by a third since the start of the month",
      values: [21, 20, 19, 18, 17, 16, 15, 15, 14],
      color: "var(--success)"
    })
  )
