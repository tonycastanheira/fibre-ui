import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Showing that a model is thinking, and what it thought, folded away under one line.",
    "A model's reasoning summary, kept out of the way of the reply."
  ],
  whenNotToUse: [
    { text: "A placeholder before the first word of a reply arrives.", instead: "shimmer" },
    { text: "A call the agent makes to a tool.", instead: "tool-call" },
    { text: "Content people need to read, rather than may want to.", instead: "chat-message" }
  ],
  usage: `
import { Reasoning } from "#ui/reasoning"

// \`item\` is a \`Run.Reasoning\` from the run's items:
// \`{ _tag: "Reasoning", id, text, streaming }\`.
Reasoning(h, { reasoning: item })`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to the line, when there is text to open. With no text, it is not a Tab stop." },
    { keys: ["Enter"], action: "Opens the reasoning, or closes it. `Space` does the same." }
  ],
  accessibility: [
    "With text, it is a native `<details>`, so a screen reader says \"Thinking\" or \"Thought\" and whether it is expanded or collapsed.",
    "It starts closed and never opens, moves focus or scrolls by itself, even as the text streams in.",
    "With an empty `text`, it is a plain line of text, with nothing to open.",
    "While streaming, a turning arc sits before \"Thinking\". It is `aria-hidden`; the word says the state.",
    "The line and the text are small and muted. They are secondary; don't put anything people must read in them.",
    "Nothing is announced as it streams. The reply is what a `chat-announcer` should say."
  ],
  motion: "While streaming, the arc turns once a second. The arrow after the line turns over 150ms as it opens or closes. With `prefers-reduced-motion: reduce`, the arc stays still and the arrow turns instantly.",
  responsive: "The text wraps to its container and keeps the model's line breaks. The line is as wide as its words, so on touch screens it is a small target; it is 12px text.",
  aiNotes: [
    "`reasoning` is required: pass the `Run.Reasoning` item as it is. The line comes from `streaming`, the content from `text`.",
    "Providers often send only a summary, or no text at all. An empty `text` is normal; don't hide the component for it.",
    "For another language pass `labels`, such as `labels: { thinking: \"A pensar\", thought: \"Pensou\" }`. Words left out stay English; `reasoningLabels` holds them. `thinkingLabel` and `thoughtLabel` still work and win over `labels`.",
    "Don't open it for people by default: reasoning is long and is rarely what they came for."
  ],
  related: ["shimmer", "tool-call", "chat-message", "agent-status", "collapsible"]
} satisfies Doc
