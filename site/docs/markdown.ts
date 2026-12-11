import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Showing a model's reply, including while it streams in.",
    "Rendering Markdown from people or other systems that must not run HTML or load images.",
    "A reply that cites its sources with `[1]`-style markers."
  ],
  whenNotToUse: [
    { text: "Showing code on its own.", instead: "code-block" },
    { text: "Showing structured data such as a tool's result.", instead: "json-viewer" },
    { text: "The list of sources behind an answer; render it beside the Markdown.", instead: "sources" }
  ],
  usage: `
import { Markdown } from "#ui/markdown"

// \`message\` is an item of the run: \`{ id, text, … }\`.
// \`sources\` are \`Source\`s, \`{ id, title, url }\`, in the order the text cites them.
Markdown(h, {
  key: message.id,
  source: message.text,
  sources,
  // The page has its own h1 and h2: a reply's \`#\` becomes an h3.
  headingOffset: 2
})`,
  keyboard: [],
  accessibility: [
    "It takes no keyboard input of its own. Tab reaches what's inside: links, citations, each code block's copy button and scrolling region, and each table's scrolling region.",
    "Markdown becomes real HTML: headings, lists, quotes and tables, so a screen reader can move by heading, list and table. Table header cells have `scope=\"col\"`.",
    "Headings keep their Markdown level by default, so `#` is an `h1`. A reply usually sits under the page's own headings: pass `headingOffset` to move every heading down, so with `headingOffset: 2` a `#` becomes an `h3`. Levels stop at `h6`, and each heading keeps the size of its Markdown level.",
    "External links open in a new tab and end with hidden text, \"(opens in a new tab)\", so a screen reader warns of it. Links are underlined, not only coloured.",
    "Citations are links named \"Source 1: \" and the source's title.",
    "Images are links by default, reading \"Image: \" and the image's alt text, or its URL when there is none. With `images: \"show\"`, they are images with the Markdown's alt text, so it must be written.",
    "Task list items are disabled native checkboxes, so a screen reader says checked or not checked.",
    "Each table sits in a scrolling region that Tab can reach, so it can be scrolled from the keyboard. The region is named by the table's position and its columns, such as \"Table: Prop, Use\", or \"Table 2 of 3: Prop, Use\" when the text has more than one, so a screen reader can tell them apart. `tableLabel` replaces the wording.",
    "Nothing is announced as it streams. Put a `chat-announcer` on the page to say the reply once it's done."
  ],
  motion: "Nothing moves.",
  responsive: "Text wraps to its container. Tables wider than the container scroll sideways inside their own border, and images shrink to fit. Code blocks follow `code-block`.",
  aiNotes: [
    "`key` and `source` are required. `key` must be unique on the page, such as the message's id: the code blocks' copy buttons are keyed from it.",
    "Raw HTML is never rendered: it shows as text. Links and image URLs must be relative or `http:`, `https:`, `mailto:` or `tel:`; others show as text.",
    "Keep `images` at its default for a model's output. A model's image URL could carry data out of the page, or track who read it.",
    "`sources[0]` is `[1]`. A marker with no source, such as `[7]` with five sources, stays as text.",
    "Pass the text as it streams in; half-written Markdown renders as far as it goes. Don't wait for the end.",
    "Pass `labels` to translate every word it adds: `image` (a function of `{ text }`), `newTab`, `table` (a function of `{ position, count, columns }`), `done` and `todo` for task boxes, and `copyCode` and `code` for code blocks. `markdownLabels` is the English default. The older `newTabLabel`, `imageLabel`, `tableLabel` and `taskLabels` still win when given.",
    "`headingOffset` is 0 by default. Set it so the reply's top heading comes one level under the heading it sits beneath, such as 2 under the page's `h2`."
  ],
  related: ["code-block", "sources", "chat-message", "message-list", "chat-announcer"]
} satisfies Doc
