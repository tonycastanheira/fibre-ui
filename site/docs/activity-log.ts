import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Showing what an agent has done in a run: each tool call and each step still under way, with its state.",
    "A side panel beside a chat that lists the run's work as it happens, so people can see what the agent is doing."
  ],
  whenNotToUse: [
    { text: "What people have done to a record, such as comments and edits.", instead: "activity-feed" },
    { text: "One tool call with its arguments and result, or an approval to give.", instead: "tool-call" },
    { text: "Dated events, such as releases or an order's history.", instead: "timeline" },
    { text: "The whole run's state in a word.", instead: "agent-status" }
  ],
  usage: `
import { ActivityLog, activityOf } from "#ui/activity-log"

// In the model: \`run: Run.Run\` (from "fibre-ui"), folded from the agent's events with \`Run.apply\`.
ActivityLog(h, {
  label: "What the agent did",
  activities: activityOf(model.run)
})

// Or write the lines yourself:
// { id: "3", title: "send_email", state: "waiting", detail: "Waiting for you" }
// \`state\` is "working", "waiting", "done" or "failed".`,
  keyboard: [],
  accessibility: [
    "It's an ordered list named by `label`, so a screen reader says \"What the agent did, list, 4 items\", then each line's state, title and `detail`, such as \"Working: search_docs, Running\".",
    "Each state has its own icon: a turning arc for working, a pause for waiting, a tick for done and a cross for failed. The shape, not only the colour, tells them apart.",
    "The icons are hidden from screen readers. Instead each line starts with its state in visually hidden words (\"Working\", \"Waiting for you\", \"Done\", \"Failed\", from `agentStateLabels`), so the state is heard whether or not the line has a `detail`. `stateLabels` translates them.",
    "It isn't a live region: new lines are not read out as they appear. Say what matters with one `chat-announcer` on the page.",
    "It takes no keyboard input and has nothing to focus.",
    "With no activities it shows `emptyLabel` as a short paragraph instead of an empty list.",
    "`label` is required and not shown. If there's a visible heading above the log, use the same words."
  ],
  motion: "The working icon turns once a second, without end. It only turns when motion is allowed, so with `prefers-reduced-motion: reduce` it stands still. Nothing else moves.",
  responsive: "One column at any width: the 28px icon column, then the text. Titles are set in monospace, and a long title with no spaces, such as a tool name, doesn't break, so on a narrow screen keep titles short or map tool names to words. There is nothing to touch.",
  aiNotes: [
    "To translate it, pass `emptyLabel` and `stateLabels` (based on `agentStateLabels`), and translate `label` and each activity's `title` and `detail`.",
    "`label` and `activities` are required. `label` names the list for a screen reader; it isn't a heading.",
    "Build `activities` with `activityOf(run)` rather than by hand. To rename tools for people, map the result: `activityOf(run).map((each) => ({ ...each, title: names[each.title] ?? each.title }))`.",
    "`state` is an agent state (`working`, `waiting`, `done`, `failed`), not a tool call's state. `activityOf` maps one to the other: calling and running are working, denied is failed.",
    "Give every activity a unique `id`; it's written to `data-activity`.",
    "Don't make it a live region and don't announce every line. Pair it with one `chat-announcer` and `Run.announcement`.",
    "`stateLabels` replaces the hidden state words, for other languages: `{ working: \"En cours\" }`. Missing states keep `agentStateLabels`.",
    "Order is as given. `activityOf` lists tool calls in the order they happened, then the steps under way."
  ],
  related: ["timeline", "tool-call", "agent-status", "chat-announcer", "activity-feed"]
} satisfies Doc
