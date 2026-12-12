import type { Html } from "effect/ui/html"
import { RelativeTime, relativeTime } from "#ui/relative-time"

export const meta = {
  title: "In a sentence",
  about: "`RelativeTime` draws the words in a `<time>` element with the full date on hover; with `refresh`, they move on every minute. `relativeTime` returns the words alone, for a label of your own."
}

// A label function takes the words, so a translation can put them anywhere in the sentence.
const saved = ({ when }: { readonly when: string }) => `Draft saved ${when}`

export default <Msg>(h: Html.H<Msg>) => {
  // Every date counts from this one moment, so "in 2 weeks" isn't cut to 1 by the time it draws.
  const now = Date.now()
  return h.ul.class("grid gap-2 text-sm text-foreground").children(
    h.li.children("Last edited ", RelativeTime(h, { key: "example-edited", date: new Date(now - 4 * 60_000), now: new Date(now), refresh: true })),
    h.li.children("Report sent ", RelativeTime(h, { date: new Date(now - 3 * 86_400_000), now: new Date(now) })),
    h.li.children("Due ", RelativeTime(h, { date: new Date(now + 2 * 7 * 86_400_000), now: new Date(now) })),
    h.li.class("text-muted-foreground").children(saved({ when: relativeTime({ date: new Date(now - 45_000), now: new Date(now) }) }))
  )
}
