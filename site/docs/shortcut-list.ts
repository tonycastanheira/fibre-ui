import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A help panel that lists an app's keyboard shortcuts in groups, often in a dialog opened with \"?\".",
    "A settings or help page that documents the shortcuts a page offers."
  ],
  whenNotToUse: [
    { text: "One key shown next to a menu item or in a sentence.", instead: "kbd" },
    { text: "Finding and running commands by name.", instead: "command-palette" },
    { text: "A shortcut hint on a single button.", instead: "tooltip" }
  ],
  usage: `
import { ShortcutList } from "#ui/shortcut-list"

ShortcutList(h, {
  groups: [
    { title: "General", shortcuts: [{ action: "Search", keys: ["Mod", "K"] }, { action: "Show shortcuts", keys: ["?"] }] },
    { title: "Chat", shortcuts: [{ action: "New line", keys: ["Shift", "Enter"] }, { action: "Stop", keys: ["Escape"] }] }
  ]
})`,
  keyboard: [],
  accessibility: [
    "Each group is a `section` with its title as a heading (`h3` by default), then a description list: each action is a term and its keys are its description. A screen reader can move by heading, then through the list.",
    "The keys are drawn as key caps but hidden from screen readers. In their place is hidden text with the keys' names joined by \"+\", so a screen reader says \"Search, Command + K\" on a Mac and \"Search, Control + K\" elsewhere, never the ⌘ symbol.",
    "Only `Mod`, `Alt` and `Shift` are renamed. Other keys are read as you write them, so write \"Escape\" rather than \"Esc\".",
    "Group titles are drawn in capitals by CSS; a screen reader reads them as written.",
    "It takes no keyboard input and has nothing to focus. It only lists shortcuts; the app must handle them.",
    "Group titles are `h3` by default, for a list under an `h2` such as a dialog's title. Set `headingLevel` (2, 3 or 4) to one below the heading the list sits under, so the outline doesn't skip a level."
  ],
  motion: "Nothing moves.",
  responsive: "Each row puts the action on the left and its keys on the right, and fills its container. A long action wraps; the keys stay on one line. There is nothing to touch.",
  aiNotes: [
    "For another language pass `labels`: `shown` and `spoken` give `Mod`, `Alt` and `Shift` for a Mac and elsewhere, and `keys({ keys })` reads a shortcut's keys as one. `shortcutListLabels` holds the English.",
    "`groups` is the only required option.",
    "Write each key as its own string: `[\"Mod\", \"K\"]`, not `[\"⌘K\"]` or `[\"Ctrl+K\"]`.",
    "Use `Mod` for the key that is ⌘ on a Mac and Ctrl elsewhere. Don't write both, and don't write `Cmd` or `Ctrl` yourself.",
    "Set `headingLevel` to one level below the nearest heading above the list: 2 when the page's `h1` is directly above it, 3 under an `h2` such as a dialog title.",
    "The platform is read from the browser. Pass `mac` when rendering on a server, in tests, or to show one platform's keys on purpose.",
    "It doesn't bind any keys. Keep the list in step with the shortcuts the app really handles."
  ],
  related: ["kbd", "command-palette", "dialog", "tooltip"]
} satisfies Doc
