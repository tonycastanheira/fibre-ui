import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Naming a key or a shortcut in help text, such as \"Press Ctrl K to search\".",
    "Showing a shortcut beside a menu item or a button's tooltip.",
    "A list of keyboard shortcuts on a help page."
  ],
  whenNotToUse: [
    { text: "A whole table of shortcuts with their actions.", instead: "shortcut-list" },
    { text: "Code, file names or values the user types.", instead: "code-block" },
    { text: "A short status or count next to a label.", instead: "badge" },
    { text: "Something people press. A key drawn with `Kbd` is not a button." }
  ],
  usage: `
import { Kbd, KbdGroup } from "#ui/kbd"

h.p.children(
  "Press ", KbdGroup(h, ["Ctrl", "K"]), " to search, or ", Kbd(h).children("Esc"), " to close."
)`,
  keyboard: [],
  accessibility: [
    "Each key is a `<kbd>` element holding its text, so a screen reader reads the text as part of the sentence. It isn't focusable and takes no keys.",
    "`KbdGroup` draws its keys side by side with no \"+\" between them, so \"Ctrl\" then \"K\" is read as \"Ctrl K\". Say in the text that they are pressed together when that isn't clear.",
    "Write key names as words where you can, such as \"Ctrl\", \"Shift\" and \"Enter\". Some screen readers don't read symbols such as `⌘` or `⇧` as the key's name.",
    "A key is marked by its border and a darker bottom edge as well as its muted background, so it doesn't rely on colour.",
    "It can't be selected as text, so a reader can't copy the key name from it."
  ],
  motion: "Nothing moves.",
  responsive: "It's an inline box that stays on one line. It is 20px tall, 18px at `size: \"sm\"` and 24px at `size: \"lg\"`, and grows wider for longer names. `KbdGroup` can break onto the next line between keys in a narrow paragraph.",
  aiNotes: [
    "`KbdGroup` takes the keys as its second argument, an array of strings: `KbdGroup(h, [\"Ctrl\", \"K\"])`. Its options come third.",
    "Give `Kbd` its key as children: `Kbd(h).children(\"Esc\")`.",
    "Don't put `.on(\"click\", ...)` on a key. It isn't focusable, so keyboard users can't press it.",
    "Show the shortcut for the platform the user is on, such as \"Ctrl\" or \"⌘\", but keep the words the same elsewhere on the page.",
    "Use `kbdVariants` only to make another element look like a key."
  ],
  related: ["shortcut-list", "tooltip", "menu", "command-palette"],
  options: {
    Kbd: {
      size: "The key's height and text size: `sm` (18px), `default` (20px) or `lg` (24px). `default` when left out."
    }
  }
} satisfies Doc
