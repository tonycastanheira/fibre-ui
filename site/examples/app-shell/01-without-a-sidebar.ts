import type { Html } from "effect/ui/html"
import { AppShell } from "#ui/app-shell"
import { buttonVariants } from "#ui/button"

export const meta = { title: "Without a sidebar", about: "Only a top bar and the page, for an app with few places. `mainElement: \"div\"` when the shell sits inside a page that has its own `<main>`." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("h-64 w-full overflow-hidden rounded-lg border").children(
    AppShell(h, {
      mainElement: "div",
      mainId: "app-shell-no-sidebar-content",
      header: [
        h.span.class("text-[13px] font-semibold").children("Rota"),
        h.a.class(buttonVariants({ variant: "ghost", size: "sm", class: "ml-auto" })).attr("href", "#help").children("Help")
      ],
      children: h.div.class("grid gap-2 text-[13px]").children(
        ...["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((day) =>
          h.div.class("flex justify-between rounded-md border px-3 py-2").children(h.span.children(day), h.span.class("text-muted-foreground").children("4 on shift"))
        )
      )
    })
  )
