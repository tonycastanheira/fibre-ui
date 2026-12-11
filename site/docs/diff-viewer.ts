import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Showing what changed between two versions of a short text, such as a config file or an edited reply.",
    "Letting someone check an agent's proposed edit before they accept it.",
    "Working out a line diff in the browser with `diffLines`, to count or show changes your own way."
  ],
  whenNotToUse: [
    { text: "Showing one version of some code.", instead: "code-block" },
    { text: "Texts thousands of lines long: work the diff out on a server and show the result your own way." },
    { text: "Structured data that changed field by field.", instead: "json-viewer" }
  ],
  usage: `
import { DiffViewer } from "#ui/diff-viewer"

DiffViewer(h, {
  title: "theme.ts",
  before: model.original,
  after: model.edited
})`,
  keyboard: [],
  accessibility: [
    "It's a `figure` whose caption is the `title` and the counts of lines added and removed.",
    "The lines are a table, one row per line, so a screen reader can read them in order. Each changed line starts with a hidden \"Added: \" or \"Removed: \", so the change is said in words, not only shown by colour and the \"+\" or \"−\" mark. Change the words with `labels`.",
    "The \"+\" and \"−\" column is hidden from screen readers, since the words already say it.",
    "The two line-number columns have hidden headers, \"Old line\" and \"New line\", so a screen reader names each number. Change them with `labels.before` and `labels.after`.",
    "Removed lines are tinted red and added lines green; the marks and the hidden words mean colour is never the only sign.",
    "Line numbers and marks can't be selected, so copying from it copies only the text.",
    "The box the lines scroll in is a `region` named by `title`, else \"Changes\" (`labels.region` changes it), and a Tab stop, so keyboard users can focus it and scroll long lines with the arrow keys. Its focus outline is drawn just inside its edge. It is a Tab stop even when every line fits."
  ],
  motion: "Nothing moves.",
  responsive: "It fills the width it's given. Lines keep their own whitespace and don't wrap. When a line is wider than the box, the table scrolls sideways inside its border. Nothing in it is touched.",
  aiNotes: [
    "Translate what a screen reader hears with `labels` (`diffViewerLabels` holds the English).",
    "`before` and `after` are required: the two whole texts, split on line breaks.",
    "The diff is worked out on every render, in time and memory that grow with the product of the two lengths. Keep the texts to a file or a reply; for long texts, work it out on a server.",
    "`diffLines({ before, after })` is exported, for counting changes or drawing them another way.",
    "Pass `title`, such as the file name; without it the caption shows only the counts, and the scrolling box is named \"Changes\".",
    "Every word a screen reader hears is in `labels`: `added`, `removed`, `before`, `after` and `region`. Translate them together."
  ],
  related: ["code-block", "json-viewer", "log-viewer"]
} satisfies Doc
