import type { Html } from "effect/ui/html"
import { ShortcutList } from "#ui/shortcut-list"

export const meta = { title: "Mac and other keyboards", about: "`mac` forces the platform: `Mod`, `Alt` and `Shift` show as ⌘ ⌥ ⇧ on a Mac and as words elsewhere." }

const groups = [{ title: "Editing", shortcuts: [{ action: "Save", keys: ["Mod", "S"] }, { action: "Redo", keys: ["Mod", "Shift", "Z"] }, { action: "Move a line up", keys: ["Alt", "↑"] }] }]

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid w-full max-w-xl gap-8 sm:grid-cols-2").children(
    ShortcutList(h, { mac: true, headingLevel: 4, groups: groups.map((group) => ({ ...group, title: `${group.title} on a Mac` })) }),
    ShortcutList(h, { mac: false, headingLevel: 4, groups: groups.map((group) => ({ ...group, title: `${group.title} on Windows and Linux` })) })
  )
