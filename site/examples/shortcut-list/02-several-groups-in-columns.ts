import type { Html } from "effect/ui/html"
import { ShortcutList } from "#ui/shortcut-list"

export const meta = { title: "Several groups in columns", about: "A `class` with a grid lays groups side by side, as in a shortcuts dialog." }

export default <Msg>(h: Html.H<Msg>) =>
  ShortcutList(h, {
    headingLevel: 4,
    class: "w-full max-w-2xl gap-x-10 sm:grid-cols-2",
    groups: [
      { title: "Go to", shortcuts: [{ action: "Inbox", keys: ["G", "I"] }, { action: "Rota", keys: ["G", "R"] }, { action: "Reports", keys: ["G", "P"] }] },
      { title: "Patients", shortcuts: [{ action: "Find a patient", keys: ["Mod", "K"] }, { action: "New note", keys: ["N"] }, { action: "Hand over", keys: ["Shift", "H"] }] }
    ]
  })
