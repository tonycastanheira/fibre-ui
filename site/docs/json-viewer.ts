import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Showing a JSON value that people explore, such as an API response or a tool's result.",
    "Large or nested data where people need to open one part at a time."
  ],
  whenNotToUse: [
    { text: "JSON that people read or copy as text.", instead: "code-block" },
    { text: "A few named facts about one thing.", instead: "description-list" },
    { text: "A tree that people select from, such as files.", instead: "tree-view" },
    { text: "A stream of log lines.", instead: "log-viewer" }
  ],
  usage: `
import { JsonViewer } from "#ui/json-viewer"

// \`value\` is parsed JSON, such as \`JSON.parse(response)\`, not a string.
JsonViewer(h, {
  label: "Response",
  value: model.response,
  open: 2
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to each object or array's line, in order, whether open or closed. Closed ones' contents are skipped." },
    { keys: ["Enter"], action: "Opens or closes the focused object or array. `Space` does the same." }
  ],
  accessibility: [
    "Each object and array is a native `<details>`, so a screen reader says whether it is expanded or collapsed. Its line says its key and how many entries it holds, such as \"user: {3 keys}\" or \"tags: [2 items]\". An empty object or array is plain text, `{}` or `[]`, with nothing to open.",
    "The tree is nested lists, so a screen reader says how many entries each level holds and how deep it is.",
    "Strings are quoted, so `\"1\"` and `1` read and look different. Numbers and booleans are in the brand colour, and `null` is muted, but the text itself always says the type.",
    "The arrow before each object or array is `aria-hidden`; its open or closed state comes from `<details>`.",
    "The tree is set `dir=\"ltr\"`, like code, so keys, quotes and the arrows stay in order on a right-to-left page.",
    "With `label`, the tree is a `group` with that name. Without it, it has no name: give it one, or a visible heading just before it."
  ],
  motion: "The arrow before an object or array turns 90° over 150ms as it opens or closes. With `prefers-reduced-motion: reduce`, it turns instantly.",
  responsive: "It fills the width it's given, and scrolls inside its own border when the tree is wider or taller than its container. Long strings break at any character rather than widening it. Each level is indented, so deep trees on a phone are best opened a level or two at a time. The lines are 24px tall.",
  aiNotes: [
    "`value` is required. Pass the parsed value: a JSON string is shown as one quoted string.",
    "`open` is how many levels start open, counting the outermost: 1 opens only the top, and 0 starts it all closed.",
    "Every node is drawn, even inside closed ones. For very large values, show a part, or let people load more.",
    "Don't show secrets such as tokens: opening and closing is not hiding.",
    "The open and closed state is the browser's own; it isn't kept in the model.",
    "Pass `labels` to translate the entry counts, `arrayCount` and `objectCount`, each a function of `{ count }` that picks its own plural. `jsonViewerLabels` is the English default."
  ],
  related: ["code-block", "tree-view", "description-list", "tool-call", "log-viewer"]
} satisfies Doc
