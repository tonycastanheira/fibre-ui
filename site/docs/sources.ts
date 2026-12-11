import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Under an assistant's answer, listing the sources it drew on, with numbered citations in the text.",
    "Any text that cites web pages or documents, where people may want to check where a claim came from."
  ],
  whenNotToUse: [
    { text: "A preview of one link shown on hover.", instead: "preview-card" },
    { text: "Files the person attached to a message.", instead: "attachments" },
    { text: "Links that move around the app.", instead: "navigation-links" }
  ],
  usage: `
import { Citation, Sources } from "#ui/sources"

// \`sources: ReadonlyArray<Source>\`, each \`{ id, title, url, site?, snippet? }\`.
h.p.children(
  "Phones passed desktops in April",
  Citation(h, { index: 1, source: sources[0]! }),
  "."
),
Sources(h, { sources })`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to each citation in the text, then to \"Used 3 sources\", then, while it's open, to each source." },
    { keys: ["Enter"], action: "On \"Used 3 sources\", opens or closes the list; `Space` does the same. On a source or a citation, follows its link." }
  ],
  accessibility: [
    "The list is folded in a native `details`, so a screen reader says \"Used 3 sources, collapsed\" and then \"expanded\".",
    "Each source is one link named by its number, title and site, such as \"1. Annual report, example.com (opens in a new tab)\". The link's words are in its name in the order they're read, so people who follow a link by speaking its name can say what they see. The snippet sits outside the link, as plain text after it, and the number badge is for the eye.",
    "A citation is a link named \"Source 1:\" and the title, and shows the title as a tooltip on hover.",
    "Links that are `http` or `https` open in a new tab, without giving the page access to this one (`noopener noreferrer`), and say so in their name. `newTabLabel` translates those words.",
    "A `url` that isn't relative, `http(s):`, `mailto:` or `tel:`, such as `javascript:`, is not made a link: the source shows as plain text. A citation for one is plain text too: the number is hidden from screen readers and visually hidden text says \"Source 1:\" and the title instead, so the title is heard, not only the number.",
    "Sources and citations show the theme's 2px focus ring."
  ],
  motion: "The arrow before \"Used 3 sources\" turns a quarter when the list opens, over 150ms. With `prefers-reduced-motion: reduce`, it turns at once. The list itself appears without animation.",
  responsive: "Sources are one column, and two from 640px wide. Titles and snippets are cut after two lines and the site after one. Each source's link covers its whole card, so it's easy to tap; a citation is small, so the list is the better target on touch screens.",
  aiNotes: [
    "`sources` is required. Each source needs `id`, `title` and `url`; `site` defaults to the URL's host.",
    "Number citations from 1, in the order of `sources`, so they match the cards.",
    "URLs from a model are shown as text, not followed, when they aren't relative, `http(s):`, `mailto:` or `tel:`. That is the only check it makes.",
    "`label` gets the count, for other languages: `(count) => count === 1 ? \"1 source\" : count + \" sources\"`.",
    "Show it only when the answer has finished streaming, so the list doesn't change under the reader."
  ],
  related: ["markdown", "chat-message", "reasoning", "preview-card", "collapsible"]
} satisfies Doc
