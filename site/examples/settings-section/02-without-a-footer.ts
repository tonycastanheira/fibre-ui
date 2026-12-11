import type { Html } from "effect/ui/html"
import { SettingsSection } from "#ui/settings-section"

export const meta = { title: "Without a footer", about: "Leave out `footer` for a section with nothing to save, such as one that only shows facts." }

export default <Msg>(h: Html.H<Msg>) =>
  SettingsSection(h, {
    id: "settings-section-plan",
    headingLevel: 3,
    class: "w-full",
    title: "Plan",
    description: "Billed every year in January.",
    children: h.dl.class("m-0 grid grid-cols-[8rem_1fr] gap-y-2").children(
      h.dt.class("text-muted-foreground").children("Plan"),
      h.dd.class("m-0").children("Team, 40 seats"),
      h.dt.class("text-muted-foreground").children("Next invoice"),
      h.dd.class("m-0").children("€3,840 on 1 January")
    )
  })
