import type { Html } from "effect/ui/html"
import { Attachments } from "#ui/attachments"

export const meta = { title: "On a sent message", about: "Without `onRemove` there are no remove buttons: the files are already sent. `label` names the list." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("ml-auto grid w-fit max-w-[80%] justify-items-end gap-2 text-[14px]").children(
    Attachments(h, {
      label: "Files on this message",
      items: [
        { id: "rota", name: "december-rota.pdf", size: 184_320, type: "application/pdf", state: "ready" },
        { id: "floor", name: "ward-4-floor-plan.png", size: 2_411_724, type: "image/png", state: "ready" }
      ]
    }),
    h.p.class("m-0 rounded-lg bg-brand-wash px-3 py-2").children("Do these two still match?")
  )
