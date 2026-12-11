import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A short status next to a record, such as Paid, Pending or Overdue in a table row.",
    "A label that marks something as new, beta or current.",
    "A count on a tab or a button, using `badgeVariants` on your own element.",
    "Tags someone has added, each with a `BadgeRemove` button to take it off."
  ],
  whenNotToUse: [
    { text: "Something people press to filter or pick. A badge looks static.", instead: "toggle-group" },
    { text: "Online, away or busy beside a person or a service.", instead: "status-dot" },
    { text: "A message that needs a sentence and possibly an action.", instead: "alert" },
    { text: "Typing and editing a list of tags.", instead: "tag-input" },
    { text: "A keyboard shortcut.", instead: "kbd" }
  ],
  usage: `
import { Badge, BadgeDot, BadgeRemove } from "#ui/badge"

// A status. The word carries the meaning; the colour repeats it.
Badge(h, { variant: "success" }).children(BadgeDot(h), "Paid")

// A tag that can be removed.
// In the messages: \`TagRemoved: { tag: Schema.String }\`.
Badge(h, { variant: "secondary" }).children(
  tag,
  BadgeRemove(h, { label: \`Remove \${tag}\` }).on("click", Msg.TagRemoved({ tag }))
)`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to a `BadgeRemove` button. A badge itself is not focusable." },
    { keys: ["Enter"], action: "Presses the focused `BadgeRemove` button. `Space` does the same." }
  ],
  accessibility: [
    "A badge is a plain `<span>`. A screen reader reads its text and nothing else: the variant's colour isn't announced. The `success`, `warning` and `destructive` badges keep their text in the foreground colour, which always meets 4.5:1, and show the status colour in their tint, border and dot.",
    "So the words must carry the meaning. Write \"Overdue\", not a red badge with no text, and don't rely on `success`, `warning` or `destructive` colours alone.",
    "`BadgeDot` is hidden from screen readers with `aria-hidden=\"true\"`. It is decoration only.",
    "`BadgeRemove` is a native `<button>` named by `label`. Name the thing it removes, such as \"Remove design\", not just \"Remove\".",
    "`BadgeRemove` shows the theme's 2px focus outline when it has keyboard focus, and its icon goes from 70% to full opacity on hover and focus.",
    "When a removed badge takes focus away with it, move focus somewhere sensible, such as the next badge or the input that adds them."
  ],
  motion: "A badge drawn as a link changes its background over 150ms on hover. `BadgeRemove` changes its background and opacity over 150ms. With `prefers-reduced-motion: reduce`, both changes are instant.",
  responsive: "A badge never wraps: its text stays on one line, so keep labels to a word or two. It is 18px tall at `size: \"sm\"`, 20px by default and 24px at `lg`. `BadgeRemove` is drawn as a 14px circle but takes presses over a 24px square around it; on touch screens, still leave room between badges.",
  aiNotes: [
    "It has no text of its own: the words and `BadgeRemove`'s `label` are yours, so translate those.",
    "`BadgeRemove` needs `label`, and you chain the message on it with `.on(\"click\", ...)`. It sends nothing otherwise.",
    "For a link or a count that should look like a badge, use `badgeVariants({ variant })` as the element's class, such as `h.a.class(badgeVariants({ variant: \"outline\" }))`. Only links get a hover colour.",
    "Don't use a badge as a button. If it needs pressing, use a `toggle` or a `button` instead.",
    "Don't use colour as the only signal. Pick the variant to match the words, not instead of them.",
    "Keep badge text short. It doesn't wrap or truncate."
  ],
  related: ["status-dot", "tag-input", "kbd", "alert", "button"]
} satisfies Doc
