import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "The left column of a course player, or its drawer on phones, to show where the learner is.",
    "A course's overview page, listing its sections and lessons with what is done.",
    "A course whose later lessons are locked until an earlier one is passed."
  ],
  whenNotToUse: [
    { text: "The headings of one long page, to jump between them.", instead: "table-of-contents" },
    { text: "Steps of one form or task, done in order.", instead: "stepper" },
    { text: "A nested tree of folders or pages with no progress.", instead: "tree-view" },
    { text: "Plain sections that fold, with no lessons or progress.", instead: "accordion" }
  ],
  usage: `
import { CourseOutline } from "#ui/course-outline"

// In the model: \`open: ReadonlyArray<string>\`, starting with the current lesson's section.
// In the update:
Toggled: ($, { id }) => ({
  ...$.model,
  open: $.model.open.includes(id) ? $.model.open.filter((each) => each !== id) : [...$.model.open, id]
})

// In the view:
CourseOutline(h, {
  id: "outline",
  title: course.title,
  sections: course.sections,
  current: model.lessonId,
  open: model.open,
  onToggle: (id) => Msg.Toggled({ id }),
  href: (id) => \`/courses/\${course.id}/lessons/\${id}\`
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to each section's button, then to each lesson in an open section." },
    { keys: ["Enter", "Space"], action: "On a section's button, folds or unfolds the section." },
    { keys: ["Enter"], action: "On a lesson, opens it." },
    { keys: ["Escape"], action: "Closes a locked lesson's tooltip." }
  ],
  accessibility: [
    "The outline is a `nav` named by the course's title, which is its `h2`.",
    "Each section's title is an `h3` around a button that says whether it is expanded. The button's name ends with how many of its lessons are done, such as \"1 of 3 lessons done\"; the short \"1/3\" beside it is hidden from screen readers.",
    "The bar at the top is a `progressbar` named by \"4 of 11 lessons done\", with the percentage as its value.",
    "Each lesson's state shows as an icon and is said in words, such as \"In progress\", so it never rests on colour or shape alone. Each kind's icon is an image with a name, such as \"Video\".",
    "The current lesson has `aria-current=\"page\"`, a tint and a bar at its start, and is scrolled into view when the outline is drawn and when `current` changes. Only the box the outline scrolls in moves, never the page, so the page doesn't jump on load; an outline that doesn't scroll on its own is left where it is.",
    "A locked lesson is never a link. With a `lockedReason` it is a button marked `aria-disabled` that does nothing, so keyboard users can reach it: the reason shows in a tooltip on hover and focus, and is the button's description for screen readers. Without one it can't take focus.",
    "Lessons are links with `href`, or buttons with `onSelect`, and are at least 44px tall."
  ],
  motion: "A section's panel grows and shrinks as it folds, its chevron turns, and the bar's fill eases to its new width. Hovered lessons change colour at the theme's fast speed. With `prefers-reduced-motion: reduce` all of these jump.",
  responsive: "It fills its container and has no fixed width, so it fits a 280px column or a drawer at 360px. Long titles, and Portuguese labels, wrap rather than being cut. Each lesson and section button is at least 44px tall for touch.",
  aiNotes: [
    "It keeps no state: the app owns `open` and `current`. Put the current lesson's section in `open`, or the lesson won't show.",
    "`onToggle` gets one section's id: add it to `open` if it's missing, and remove it if it's there.",
    "Give `href` for real addresses, or `onSelect` to move inside the app. With both, a click sends `onSelect` and the link's address stays for opening in a new tab.",
    "Give each locked lesson a `lockedReason` in the app's words, such as \"Pass the quiz in section 1 first\".",
    "`minutes` is a number. It is written by `Intl.NumberFormat` with the unit `minute` in `locale`, such as `1,5 min` for `pt-BR`.",
    "Pass `labels` and `locale` together for another language. `done` and `sectionProgress` get numbers, so a translation can choose its own plural.",
    "Give `id` a value unique on the page, and the outline a title unique on the page, so two outlines have different landmark names."
  ],
  related: ["accordion", "progress", "tooltip", "drawer", "table-of-contents"]
} satisfies Doc
