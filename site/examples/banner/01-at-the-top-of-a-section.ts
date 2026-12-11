import type { Html } from "effect/ui/html"
import { Banner } from "#ui/banner"
import { buttonVariants } from "#ui/button"

export const meta = { title: "At the top of a section", about: "A banner can belong to one part of a page, such as a card whose data is out of date." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid w-full max-w-lg gap-4 rounded-xl border bg-card p-4 text-[13px]").children(
    Banner(h, {
      tone: "warning",
      title: "This rota was last synced 3 days ago",
      action: h.a.class(buttonVariants({ variant: "outline", size: "sm" })).attr("href", "#sync").children("Sync now")
    }),
    h.div.class("grid gap-1").children(
      ...["Monday: 6 on shift", "Tuesday: 5 on shift", "Wednesday: 6 on shift"].map((line) => h.p.class("m-0 text-muted-foreground").children(line))
    )
  )
