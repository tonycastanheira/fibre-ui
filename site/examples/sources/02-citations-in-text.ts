import type { Html } from "effect/ui/html"
import { Citation, type Source, Sources } from "#ui/sources"

export const meta = { title: "Citations in your own text", about: "`Citation` puts a numbered marker in any text; give it the same number as the source's place in `Sources`." }

const sources: ReadonlyArray<Source> = [
  { id: "late", title: "Late payment terms", url: "/help/late-payments", site: "Billing help" },
  { id: "fees", title: "Reminder fees", url: "/help/reminder-fees", site: "Billing help" }
]

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid w-full max-w-2xl gap-3 text-[14px]").children(
    h.p.class("m-0 leading-relaxed").children(
      "Invoices are overdue 30 days after they're sent",
      Citation(h, { index: 1, source: sources[0]! }),
      ", and each reminder after that adds a fixed fee",
      Citation(h, { index: 2, source: sources[1]! }),
      "."
    ),
    Sources(h, { sources })
  )
