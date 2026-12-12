import type { Html } from "effect/ui/html"
import { CourseCard } from "#ui/course-card"

export const meta = {
  title: "My courses",
  about: "A grid of a learner's courses, one card in each state. Each card is one link named by its title; a course past its due date says how late it is, in words and with an icon. A course that is done shows no due date."
}

const day = 86_400_000

export default <Msg>(h: Html.H<Msg>) => {
  const now = Date.now()
  const courses = [
    { title: "Sepsis recognition and the first hour", lessons: 8, minutes: 45, progress: 0, state: "not-started", due: now + 3 * day },
    { title: "Safe handover between shifts", lessons: 6, minutes: 30, progress: 0.4, state: "in-progress", due: now - 2 * day },
    { title: "Leading a ward huddle", lessons: 1, minutes: 12, progress: 0.75, state: "in-progress", due: now + 12 * day },
    { title: "Medication safety", lessons: 10, progress: 1, state: "done", due: now - 20 * day }
  ] as const
  return h.ul.class("m-0 grid w-full list-none gap-4 p-0 sm:grid-cols-2").attr("aria-label", "My courses").children(
    ...courses.map((course, index) =>
      h.li.key(`${index}`).children(
        CourseCard(h, {
          title: course.title,
          href: `#example-course-${index + 1}`,
          lessons: course.lessons,
          ...("minutes" in course ? { minutes: course.minutes } : {}),
          progress: course.progress,
          state: course.state,
          due: new Date(course.due),
          // The same moment the due dates count from, so "in 3 days" isn't cut to 2 by the time it draws.
          now: new Date(now)
        })
      )
    )
  )
}
