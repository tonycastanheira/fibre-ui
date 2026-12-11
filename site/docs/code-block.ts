import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Showing code or a command that people will copy, such as install steps or a config file.",
    "Code in an assistant's answer, with a copy button and the file name above it."
  ],
  whenNotToUse: [
    { text: "A word or two of code inside a sentence: use a plain `code` element." },
    { text: "Showing what changed between two versions.", instead: "diff-viewer" },
    { text: "Structured data that people open and close to explore.", instead: "json-viewer" },
    { text: "Output that keeps arriving, such as a build's log.", instead: "log-viewer" },
    { text: "A copy button next to a value that isn't a block of code.", instead: "copy-button" }
  ],
  usage: `
import { CodeBlock } from "#ui/code-block"

CodeBlock(h, {
  key: "install",
  title: "Terminal",
  code: "bun add fibre-ui"
})

// Coloured code: still pass \`code\`, which is what the button copies.
// CodeBlock(h, { key: "config", title: "components.json", language: "json", code, highlighted })`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the copy button, then to the code's region. The region is always a Tab stop, so it can be scrolled." },
    { keys: ["Enter"], action: "On the copy button, copies the code. `Space` does the same." },
    { keys: ["ArrowLeft", "ArrowRight"], action: "With the code focused, the browser scrolls long lines sideways. Without `wrap`, this is the keyboard's way to read them." }
  ],
  accessibility: [
    "The copy button is named \"Copy\" and the title, such as \"Copy Terminal\", or \"Copy code\" without a title; `copyLabel` replaces it. After a press it says \"Copied\" once, or \"Couldn't copy\", and focus stays on it.",
    "The code sits in a region with `tabindex=\"0\"`, so keyboard users can reach and scroll it. It shows the theme's full-strength 2px focus outline, drawn just inside the block's edge so the rounded corners don't clip it.",
    "The region is named by the title, or the language without one, or `label` (\"Code\" by default), so a screen reader says \"Terminal, region\" as focus lands on it.",
    "With a title or language, the header row is the `figure`'s `figcaption`, and the figure is named by that text alone (`aria-labelledby`), not by the copy button beside it. Without either, the figure has no name.",
    "The code is read as plain text. If you pass `highlighted`, colour should only decorate: nothing a reader needs is carried by it.",
    "Text is the theme's foreground on its muted background; the header is on the card colour.",
    "The code is set `dir=\"ltr\"`, so it reads left to right on a right-to-left page; the header still follows the page."
  ],
  motion: "The copy button's colours change over 150ms when hovered, and it nudges down 1px while pressed. With `prefers-reduced-motion: reduce`, the colour change is instant. The icon swaps to a tick for two seconds after a copy; that's a swap, not an animation.",
  responsive: "The block is as wide as its container. Long lines scroll sideways inside it by default; `wrap: true` wraps them, which reads better on a phone for long commands. The title is cut with an ellipsis when there's no room. The copy button is 28px square, small for a finger, so leave space around the block's header.",
  aiNotes: [
    "Translate its text with `labels` (`codeBlockLabels` holds the English): the copy button's names, the region's name and what is said after a copy. `copyLabel` and `label` still win over them.",
    "`key` and `code` are required. `key` must be unique on the page: it mounts the copy button as `<key>-copy`.",
    "It doesn't colour code. For colours, pass elements as `highlighted`, such as Shiki's output turned into elements, never an HTML string.",
    "With `highlighted`, still pass `code`: the button copies `code`, not what's shown.",
    "Give a `title`, such as a file name, for anything longer than one line, so the button says what it copies.",
    "`language` only labels the block (`data-language`, and the header and region name without a title). It doesn't change how the code is shown.",
    "`label` names the scrolling region only when there's no `title` or `language`; pass it to translate \"Code\".",
    "The `figcaption`'s heading takes the id `<key>-caption`, another reason `key` must be unique on the page."
  ],
  related: ["copy-button", "diff-viewer", "json-viewer", "log-viewer", "markdown"]
} satisfies Doc
