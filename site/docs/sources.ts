import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Under an assistant's answer, listing the sources it drew on, with numbered citations in the text.",
    "Any text that cites web pages or documents, where people may want to check where a claim came from.",
    "Answers that quote an uploaded document: give each source its `page` and `passage`, and a citation previews the words; `onOpen` opens the document in your own viewer."
  ],
  whenNotToUse: [
    { text: "A preview of one link shown on hover.", instead: "preview-card" },
    { text: "Files the person attached to a message.", instead: "attachments" },
    { text: "Links that move around the app.", instead: "navigation-links" }
  ],
  usage: `
import { Citation, Sources } from "#ui/sources"

// \`sources: ReadonlyArray<Source>\`, each \`{ id, title, url, site?, snippet?, page?, passage? }\`.
h.p.children(
  "Phones passed desktops in April",
  Citation(h, { index: 1, source: sources[0]! }),
  "."
),
Sources(h, { sources })

// A document in the app: the citation previews its passage, and "Open
// source" opens your PDF viewer at its page with the passage highlighted.
Citation(h, { index: 1, source: handbook, onOpen: (source) => Msg.OpenedSource({ id: source.id }) })
PdfViewer(h, { key: "source", props: { src, workerSrc, page: model.page, highlight: model.passage } })`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to each citation in the text, then to \"Used 3 sources\", then, while it's open, to each source." },
    { keys: ["Enter"], action: "On \"Used 3 sources\", opens or closes the list; `Space` does the same. On a source or a citation, follows its link, or with `onOpen`, opens it in the app." },
    { keys: ["Tab"], action: "On a citation with a passage, focusing it opens its preview after 600ms; the next Tab moves into the preview, to \"Open source\"." },
    { keys: ["Escape"], action: "Closes a citation's preview. If focus was in it, focus goes back to the citation." }
  ],
  accessibility: [
    "The list is folded in a native `details`, so a screen reader says \"Used 3 sources, collapsed\" and then \"expanded\".",
    "Each source is one link named by its number, title and site, such as \"1. Annual report, example.com (opens in a new tab)\". The link's words are in its name in the order they're read, so people who follow a link by speaking its name can say what they see. The snippet sits outside the link, as plain text after it, and the number badge is for the eye.",
    "A citation is a link named \"Source 1:\" and the title, and shows the title as a tooltip on hover.",
    "Links that are `http` or `https` open in a new tab, without giving the page access to this one (`noopener noreferrer`), and say so in their name, on the cards and on the citations alike. `labels.newTab` translates those words.",
    "A `url` that isn't relative, `http(s):`, `mailto:` or `tel:`, such as `javascript:`, is not made a link: the source shows as plain text. A citation for one is plain text too: the number is hidden from screen readers and visually hidden text says \"Source 1:\" and the title instead, so the title is heard, not only the number.",
    "A citation of a source with a `passage` is described by the passage, so a screen reader says the quoted words after its name. Its preview, with the title, the page, the passage and \"Open source\", opens on hover and on keyboard focus, never takes focus by itself, and closes with Escape. The preview never opens on touch, so the citation's own link or `onOpen` still reaches the source.",
    "With `onOpen`, a source whose `url` can't be followed is a button, so it can still be opened in the app. Links then stay in the app, so their names don't say \"opens in a new tab\". A source with a passage but neither a safe `url` nor `onOpen` has nothing to open, so its citation shows no preview.",
    "The passage is a quotation, set off by a line at its start, not by colour.",
    "Sources and citations show the theme's 2px focus ring."
  ],
  motion: "The arrow before \"Used 3 sources\" turns a quarter when the list opens, over 150ms. With `prefers-reduced-motion: reduce`, it turns at once. The list itself appears without animation. A citation's preview fades in as `preview-card` does, and appears at once when opened by keyboard focus or with reduced motion.",
  responsive: "Sources are one column, and two from 640px wide. Titles and snippets are cut after two lines and the site after one. Each source's link covers its whole card, so it's easy to tap; a citation is small, so the list is the better target on touch screens.",
  aiNotes: [
    "`sources` is required. Each source needs `id`, `title` and `url`; `site` defaults to the URL's host.",
    "Number citations from 1, in the order of `sources`, so they match the cards.",
    "URLs from a model are shown as text, not followed, when they aren't relative, `http(s):`, `mailto:` or `tel:`. That is the only check it makes.",
    "To translate it, pass `labels` to `Sources` and to each `Citation`, with only the words you change; `sourcesLabels` holds the English ones. Text with values in it is a function: `summary: ({ count }) => count === 1 ? \"1 fonte\" : \\`${count} fontes\\``, `page: ({ page }) => \\`Página ${page}\\``. `locale` formats the numbers. The older `label` and `newTabLabel` options still work; `labels` wins over them.",
    "For a document the app shows itself, give the source `page` and `passage`, and pass `onOpen` to `Citation` and `Sources`. Open `pdf-viewer` with `page: source.page` and `highlight: source.passage`, so it lands on the words.",
    "A citation with a passage is a small component, keyed `citation-<source id>-<index>` by default. Give it a `key` of your own when one view cites the same source with the same number more than once, such as in two answers: `answer-2-citation-1`.",
    "Show it only when the answer has finished streaming, so the list doesn't change under the reader."
  ],
  related: ["markdown", "chat-message", "reasoning", "preview-card", "pdf-viewer", "collapsible"]
} satisfies Doc
