import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A page listing a product's releases, newest first, each with its version and date.",
    "Release notes sorted into what was added, changed, fixed and removed.",
    "Release notes written in Markdown, passed as rendered markup."
  ],
  whenNotToUse: [
    { text: "Events in a project or an account, such as who did what and when.", instead: "activity-feed" },
    { text: "A sequence of steps or milestones that aren't releases.", instead: "timeline" },
    { text: "Showing what changed between two versions of a file.", instead: "diff-viewer" }
  ],
  usage: `
import { Changelog } from "#ui/changelog"
import { Markdown } from "#ui/markdown"

Changelog(h, {
  releases: [
    {
      version: "1.2.0",
      date: "2026-12-11",
      dateLabel: "11 December 2026",
      title: "Faster search",
      changes: [
        { kind: "added", text: "Search inside attachments." },
        { kind: "fixed", text: "Results no longer repeat." }
      ]
    },
    // \`changes\` can also be markup, such as rendered Markdown.
    { version: "1.1.0", date: "2026-11-02", changes: Markdown(h, { key: "1.1.0", source: notes }) }
  ]
})`,
  keyboard: [],
  accessibility: [
    "It takes no keys of its own. Each version is a link to its own release, an ordinary link that Tab reaches.",
    "Each release is an `article` with the version as a heading, at level 2 by default or 3 with `headingLevel: 3`, so a screen reader can move from release to release by heading.",
    "The date is a `<time>` with the `YYYY-MM-DD` date in `datetime`, and `dateLabel` as the words shown and read out.",
    "Each change in a list starts with a tag saying Added, Changed, Fixed or Removed in words. The tag's tint is extra; it never carries the meaning alone.",
    "Each release has an id made from its version, `1.2.0` becoming `v1-2-0`, so `#v1-2-0` links to it.",
    "The version link is underlined only on hover. It sits in the heading, so it reads as a heading, not as a link in running text."
  ],
  motion: "Nothing moves. On a wide screen the version and date stay in view while their release scrolls past, with `position: sticky`; that is scrolling, not animation.",
  responsive: "From 768px wide the version and date sit in a 10rem column at the start of the line, and stay in view, 6rem from the top, while their release scrolls. Narrower, they sit above the changes. The changes keep a border on their start side (the left, or the right in a right-to-left page) on every width.",
  aiNotes: [
    "Pass `labels` to translate the kinds of change (\"Added\", \"Changed\", \"Fixed\", \"Removed\"), starting from `changelogLabels`, and `locale` to write each date in that language where a release has no `dateLabel`.",
    "`releases` is required. Each needs `version`, `date` as `YYYY-MM-DD`, and `changes`.",
    "Versions must be unique on the page: each is the release's key and anchor.",
    "Pass `dateLabel` to show the date in words; without it, or `locale`, the `YYYY-MM-DD` date is shown.",
    "`kind` is one of `added`, `changed`, `fixed` or `removed`. Anything else breaks the tag.",
    "Use `headingLevel: 3` when the page already has a level 2 heading above the changelog.",
    "Sort the releases yourself, newest first; it shows them in the order given."
  ],
  related: ["timeline", "activity-feed", "markdown", "table-of-contents"]
} satisfies Doc
