import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A short word such as \"Thinking…\" while an assistant works on a reply before its first word arrives.",
    "Marking a short label as \"still working\" in a chat or agent view."
  ],
  whenNotToUse: [
    { text: "Holding the place of content that is loading.", instead: "skeleton" },
    { text: "A busy indicator on its own, with no words.", instead: "spinner" },
    { text: "What an agent is doing, with its state.", instead: "agent-status" },
    { text: "Long text: the passing light makes it harder to read." }
  ],
  usage: `
import { Shimmer } from "#ui/shimmer"

model.waiting ? Shimmer(h, { text: "Thinking…" }) : ""`,
  keyboard: [],
  accessibility: [
    "It's plain text in a `span`. A screen reader reads the words, such as \"Thinking…\", if it reaches them, and nothing more.",
    "It isn't a live region and isn't meant to be one. Say what's happening with `chat-announcer`, which announces when a run starts and ends.",
    "The light is drawn in the muted and full text colours, so the text stays readable at every point of the sweep.",
    "It takes no keyboard input and isn't a Tab stop."
  ],
  motion: "A band of brighter text sweeps across the words from left to right every 2 seconds, without stopping. With `prefers-reduced-motion: reduce`, nothing moves: it is plain text in the muted colour.",
  responsive: "It's inline text and wraps like any other. Nothing in it is touched.",
  aiNotes: [
    "`text` is required and is plain text.",
    "Show it only until the first part of the reply arrives, then replace it with the reply.",
    "Don't rely on it to tell screen reader users anything: pair it with `chat-announcer`.",
    "Don't use it for whole paragraphs or for placeholders the size of content: use `skeleton`."
  ],
  related: ["skeleton", "spinner", "agent-status", "chat-announcer", "reasoning"]
} satisfies Doc
