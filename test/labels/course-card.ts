import { CourseCard, courseCardLabels } from "../../ui/course-card.ts"
import type { LabelFixture } from "./fixture.ts"

const now = new Date("2026-06-15T12:00:00Z")
const day = 86_400_000

// One card in each state, one due ahead and one overdue, so every label shows.
export default {
  component: "course-card",
  english: courseCardLabels,
  view: (h, labels) =>
    h.div.children(
      CourseCard(h, {
        title: "Alpha",
        href: "#alpha",
        lessons: 3,
        minutes: 20,
        progress: 0,
        state: "not-started",
        due: new Date(now.getTime() + 3 * day),
        now,
        labels
      }),
      CourseCard(h, {
        title: "Beta",
        href: "#beta",
        lessons: 1,
        progress: 0.5,
        state: "in-progress",
        due: new Date(now.getTime() - 2 * day),
        now,
        labels
      }),
      CourseCard(h, { title: "Gamma", href: "#gamma", lessons: 4, progress: 1, state: "done", labels })
    )
} satisfies LabelFixture
