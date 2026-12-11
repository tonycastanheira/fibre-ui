import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Events in the order they happened, each with a time, such as a release's history or an order's progress.",
    "A record of what was done to something, where the order matters more than the exact date.",
    "A short plan of milestones across the page, with `orientation: \"horizontal\"`."
  ],
  whenNotToUse: [
    { text: "People's comments and actions in a feed, newest first.", instead: "activity-feed" },
    { text: "What an agent's run has done, step by step.", instead: "activity-log" },
    { text: "Releases with lists of changes.", instead: "changelog" },
    { text: "Steps of a task the user moves through.", instead: "stepper" },
    { text: "Records people sort or compare.", instead: "table" }
  ],
  usage: `
import {
  Timeline,
  TimelineBody,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineHeader,
  TimelineItem,
  TimelineSeparator,
  TimelineTime,
  TimelineTitle
} from "#ui/timeline"

// In the model: \`events: Schema.Array(Schema.Struct({ id, title, time, when, body }))\`,
// \`time\` an ISO date such as "2026-12-10T16:00" and \`when\` how it's shown.
Timeline(h).attr("aria-label", "Release history").children(
  ...model.events.map((event) =>
    TimelineItem(h).key(event.id).children(
      TimelineSeparator(h).children(TimelineDot(h, { tone: "success" }), TimelineConnector(h)),
      TimelineContent(h).children(
        TimelineHeader(h).children(
          TimelineTitle(h).children(event.title),
          TimelineTime(h).attr("datetime", event.time).children(event.when)
        ),
        TimelineBody(h).children(event.body)
      )
    )
  )
)`,
  keyboard: [],
  accessibility: [
    "It's an ordered list, `<ol>`, so a screen reader says how many entries there are and which one it's on. Name it with `aria-label`, such as \"Release history\".",
    "It takes no keys and has nothing focusable of its own. Links and buttons inside entries keep theirs.",
    "The dot and the connector are `aria-hidden=\"true\"`, so they aren't read. `tone` only colours the dot or icon, so say what happened in the title, such as \"A test failed once\".",
    "An `avatar` dot is not hidden. Give its image `alt` text with the person's name, or `alt=\"\"` when the title names them.",
    "`TimelineTime` is a `<time>` element. Chain `.attr(\"datetime\", ...)` with a machine-readable time, and write the shown text the way people read dates.",
    "`TimelineTitle` is a `<span>`, not a heading. With `align: \"alternate\"`, the reading order stays the list's order even though entries switch sides."
  ],
  motion: "Nothing moves.",
  responsive: "Vertical, the default, works at any width: the text wraps beside the line. With `align: \"alternate\"`, each side gets half the width, which is narrow on a phone, so use `start` there. Horizontal entries share one row and don't wrap, so keep to a few short entries or switch to vertical on narrow screens. Nothing in it is a touch target.",
  aiNotes: [
    "No option is required. Give `Timeline` an `aria-label`.",
    "Every entry is a `TimelineItem` holding a `TimelineSeparator`, with a `TimelineDot` and a `TimelineConnector`, then a `TimelineContent`. The last entry's connector is hidden for you, so draw one in every entry.",
    "Key each `TimelineItem` by the event's id.",
    "Draw an SVG inside `TimelineDot` with `variant: \"icon\"`, and an image with `variant: \"avatar\"`. Leave a `dot` empty.",
    "`TimelineOpposite` only shows with `align: \"alternate\"`.",
    "Don't use `tone` as the only sign of an outcome."
  ],
  related: ["activity-feed", "activity-log", "changelog", "stepper"],
  options: {
    Timeline: {
      orientation: "`vertical` stacks the entries down the page; `horizontal` puts them in one row. `vertical` when left out.",
      align: "`start` puts every entry's text on one side of the line; `alternate` switches sides from one entry to the next, for vertical timelines. `start` when left out."
    },
    TimelineDot: {
      variant: "The marker: `dot`, a 10px circle; `icon`, a 28px circle for an SVG; or `avatar`, a 28px circle for an image. `dot` when left out.",
      tone: "The colour of a `dot` or `icon`, by what happened: `default`, `brand`, `success`, `warning` or `destructive`. It doesn't colour an `avatar`. `default` when left out."
    }
  }
} satisfies Doc
