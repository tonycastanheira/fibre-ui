import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Someone's presence, such as online, away or busy, next to their name.",
    "A service's or a record's state in a list or a table row, such as \"Deploying\" or \"Shipped\"."
  ],
  whenNotToUse: [
    { text: "A category or count, such as a plan name or \"3 new\".", instead: "badge" },
    { text: "An agent's run state, with its own icons.", instead: "agent-status" },
    { text: "A message about the whole page.", instead: "banner" },
    { text: "Something loading, with no state to name.", instead: "spinner" }
  ],
  usage: `
import { StatusDot } from "#ui/status-dot"

StatusDot(h, { tone: "online", label: "Online" })
StatusDot(h, { tone: "brand", label: "Deploying", pulse: true })`,
  keyboard: [],
  accessibility: [
    "The dot is hidden from screen readers; `label` is read as plain text, such as \"Online\".",
    "The word is shown beside the dot, so the state never rests on colour alone. With `hideLabel` the word is only for screen readers, and people who can see get the colour alone; use it only where the state is also clear another way.",
    "It isn't a live region: a change of state is not read out.",
    "It takes no keyboard input and has nothing to focus."
  ],
  motion: "With `pulse`, a copy of the dot grows and fades once a second, without end. It only plays when motion is allowed, so with `prefers-reduced-motion: reduce` the dot is still. Without `pulse` nothing moves.",
  responsive: "It sits inline with text: an 8px dot and 13px words, which wrap with the line around them. There is nothing to touch.",
  aiNotes: [
    "`tone` and `label` are required. `tone` is `online`, `busy`, `away`, `offline` or `brand`.",
    "`label` is the meaning. Write the state in words, such as \"Away\", never an empty string.",
    "Pick the tone from what the state means, not its colour: `online` takes the theme's success colour, `busy` its destructive colour, `away` its warning colour and `offline` a muted grey.",
    "Use `pulse` only for something under way that will end, such as a deploy, not for a steady state.",
    "Don't use `hideLabel` as a way to save space when the colour would be the only sign."
  ],
  related: ["badge", "agent-status", "avatar", "user-card"]
} satisfies Doc
