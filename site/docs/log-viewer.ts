import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Showing the output of a build, deploy or job, line by line, with each line's time and level.",
    "Letting someone scan for warnings and errors, or show only some levels with `levels`."
  ],
  whenNotToUse: [
    { text: "Who did what, for people to read.", instead: "activity-feed" },
    { text: "An audit trail to filter by person or action.", instead: "activity-log" },
    { text: "Code or a single command's output to copy.", instead: "code-block" },
    { text: "Thousands of lines: render only the visible ones.", instead: "virtual-list" }
  ],
  usage: `
import { LogViewer } from "#ui/log-viewer"

// In the model: \`lines: Schema.Array(Schema.Struct({ time, level, message }))\`,
// \`levels: Schema.Array(Schema.Literals(["debug", "info", "warn", "error"]))\`.
LogViewer(h, {
  label: "Deploy log",
  lines: model.lines, // { time: "14:02:11", level: "info", message: "Building site" }
  levels: model.levels
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the log box, which is one Tab stop." },
    { keys: ["ArrowDown"], action: "With the box focused, scrolls it down. `ArrowUp` scrolls up, and `PageDown`, `PageUp`, `Home` and `End` work as on any scrolling box. This is the browser's own scrolling." }
  ],
  accessibility: [
    "It's a `region` named by `label` and is a Tab stop, so keyboard users can reach it and scroll it, and a screen reader lists it in the landmarks as \"Deploy log, region\".",
    "The lines are an ordered list. Each reads as its time, its level as a word such as \"error\", and its message, so the level is never only a colour.",
    "Error lines also have a faint red background, and each level has its own text colour; the word carries the meaning.",
    "It isn't a live region. New lines aren't announced, because a log that streams would talk over everything else. If the job finishes or fails, say so once in a status message.",
    "With `levels` set, hidden lines are left out of the list, not just hidden. Show which levels are on near the log, such as with a toggle group.",
    "`label` is required and not shown. Use the same words as any visible heading."
  ],
  motion: "Nothing moves. It doesn't scroll itself to the newest line.",
  responsive: "It fills the width it's given and is at most 288px tall, scrolling inside. Messages wrap by default; with `wrap: false` each stays on one line and the box scrolls sideways. On touch screens it scrolls with a swipe.",
  aiNotes: [
    "`label` and `lines` are required. `level` is one of `debug`, `info`, `warn` and `error`.",
    "Pass lines oldest first. The component doesn't sort, trim or scroll to the end.",
    "Rows are keyed by their index, so add new lines at the end rather than the start.",
    "Don't make it a live region or wrap it in one.",
    "For more than a few hundred lines, keep only the latest in the model or use a virtual list.",
    "Pass `labels` to translate `empty` and each level's word in `levels`. `logViewerLabels` is the English default. A line's `time` is shown as it is when a string; pass a `Date` and `locale` to have it written as a time in the reader's language. An invalid `Date` leaves the time blank."
  ],
  related: ["activity-log", "activity-feed", "code-block", "virtual-list", "toggle-group"]
} satisfies Doc
