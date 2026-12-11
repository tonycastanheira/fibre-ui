import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Showing what people have done on one record, newest first, such as the history of an invoice.",
    "A short feed on a dashboard where each entry names a person, what they did and when.",
    "Entries that carry something to read with them, such as the comment someone left."
  ],
  whenNotToUse: [
    { text: "A dense audit trail of system events to filter and scan.", instead: "activity-log" },
    { text: "Steps or milestones in order, not who did what.", instead: "timeline" },
    { text: "Release notes for a product.", instead: "changelog" },
    { text: "Raw output from a process, line by line.", instead: "log-viewer" }
  ],
  usage: `
import { ActivityFeed } from "#ui/activity-feed"

// In the model: \`activity: Schema.Array(Schema.Struct({ id, actor, action, time, datetime }))\`.
ActivityFeed(h, {
  label: "Recent activity",
  items: model.activity.map((each) => ({
    id: each.id,
    actor: each.actor,
    action: each.action, // "commented on Invoice #10294"
    time: each.time, // "10 minutes ago"
    datetime: each.datetime, // "2026-01-14T10:02:00Z"
    ...(each.comment === undefined ? {} : { content: each.comment })
  }))
})`,
  keyboard: [],
  accessibility: [
    "It's a list named by `label`, so a screen reader says \"Recent activity, list, 3 items\" and then reads each entry as one sentence: \"Ines Duarte commented on Invoice #10294 10 minutes ago\". The middle dot before the time is hidden from screen readers.",
    "Each entry is an `article` with its time, and only the time, in a `<time>` element. Pass `datetime` so the time has a machine-readable value as well as the words people see.",
    "The avatar, or the initials drawn when there is no `image`, is hidden from screen readers. The actor's name is always in the text, so nothing is lost.",
    "The line joining the entries is decoration and is hidden from screen readers. It sits under the avatars on the inline start side, so it moves to the right on a right-to-left page.",
    "It takes no keyboard input of its own. Links or buttons you put in `action` or `content` are ordinary Tab stops.",
    "It isn't a live region: new entries aren't announced. If one arrives while someone is on the page and it matters, say so with a toast or a status message.",
    "`label` is required and not shown. If there's a visible heading above the feed, use the same words."
  ],
  motion: "Nothing moves.",
  responsive: "Each entry is a 32px avatar column and a text column that takes the rest of the width and wraps. It works at any width, and nothing in it needs a touch target of its own.",
  aiNotes: [
    "It has no text of its own: every word comes from `label` and the items, so translate those.",
    "`label` and `items` are required. Each item needs a unique `id`, an `actor`, an `action` and a `time`.",
    "Write `action` as the words that follow the name, without the name: \"commented on Invoice #10294\", not \"Ines commented…\".",
    "`time` is shown after a middle dot that the component adds. Don't add your own.",
    "Pass items newest first. The component doesn't sort them.",
    "Use `content` for something to read, such as the comment itself, not for actions on the entry."
  ],
  related: ["activity-log", "timeline", "changelog", "avatar"]
} satisfies Doc
