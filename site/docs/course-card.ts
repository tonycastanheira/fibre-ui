import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A learner's \"My courses\" page: a grid of the courses assigned to them, each going to its course page.",
    "Anywhere a course is shown as a choice to open, with how far the learner has got and when it is due."
  ],
  whenNotToUse: [
    { text: "The lessons inside one course, with where the learner is.", instead: "course-outline" },
    { text: "A card with buttons or links of its own inside. The whole course card is one link, so nothing else can be clicked in it.", instead: "card" },
    { text: "A table of courses an admin compares and sorts. Use a table instead." }
  ],
  usage: `
import { CourseCard } from "#ui/course-card"

h.ul.class("grid gap-4 sm:grid-cols-2 lg:grid-cols-3").children(
  ...model.courses.map((course) =>
    h.li.key(course.id).children(
      CourseCard(h, {
        title: course.title,
        href: \`/courses/\${course.id}\`,
        cover: course.coverUrl,
        lessons: course.lessonCount,
        minutes: course.minutes,
        progress: course.progress, // 0 to 1
        due: course.dueAt,
        state: course.state, // "not-started" | "in-progress" | "done"
        locale: "pt-BR"
      })
    )
  )
)`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to the card. The whole card is one Tab stop." },
    { keys: ["Enter"], action: "Follows the link to the course." }
  ],
  accessibility: [
    "The card is one `<a>` and one Tab stop. Its accessible name is the title alone, through `aria-labelledby`, so a list of links reads as a list of courses.",
    "The lessons and minutes, the progress, the due date and the call to action are the link's description, through `aria-describedby`. A screen reader says them after the title.",
    "The title is a heading, `<h3>` by default, so people can move from card to card by heading. Set `headingLevel` to fit the page.",
    "The bar is hidden from screen readers, because the words above it, such as \"40% complete\", already say the same in the description.",
    "Overdue is never shown by colour alone: it says \"2 days overdue\", in the destructive colour, with an alert icon. A date still ahead is muted, with a calendar icon.",
    "The due date's `<time>` has the full date as its `title`, the browser's own tooltip. Inside a link that adds no Tab stop, but keyboard and touch users can't open it.",
    "The cover is decoration, with empty `alt`. Without one, the course's initials show on a theme colour whose text keeps 4.5:1, hidden from screen readers.",
    "Focus shows as the theme's ring around the whole card."
  ],
  motion: "The border darkens and the arrow beside the call to action nudges forward on hover, over the theme's fast duration. With `prefers-reduced-motion: reduce`, both are instant.",
  responsive: "The card fills its grid cell, and the cover keeps a 16:9 shape. The title wraps onto two lines and is then cut with an ellipsis. On a narrow card the due date and the call to action wrap onto two lines rather than overlap. The whole card is the touch target.",
  aiNotes: [
    "Never put a button or another link inside the card: it is already one link. Put other actions beside the grid.",
    "Pass `progress` from 0 to 1, not a percentage.",
    "Pass `state` from your data; it picks Start, Continue or Review. It does not follow from `progress`.",
    "Pass `due` as a `Date`. It is hidden once `state` is `done`. Pass `now` only in tests and server rendering.",
    "Give `id` when two cards on one page share an `href`, so their element ids stay unique.",
    "To translate, pass `labels` and `locale` together. `lessons` gets `plural` from `Intl.PluralRules`, so choose the words by it rather than by `count === 1`."
  ],
  related: ["card", "progress", "relative-time", "course-outline"]
} satisfies Doc
