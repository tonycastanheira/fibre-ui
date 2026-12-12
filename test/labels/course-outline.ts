import { CourseOutline, courseOutlineLabels } from "../../ui/course-outline.ts"
import { type LabelFixture, noop } from "./fixture.ts"

export default {
  component: "course-outline",
  english: courseOutlineLabels,
  view: (h, labels) =>
    CourseOutline(h, {
      id: "fixture",
      title: "Alpha",
      sections: [
        {
          id: "s1",
          title: "Beta",
          lessons: [
            { id: "a", title: "Gamma", kind: "lesson", state: "done", minutes: 5 },
            { id: "b", title: "Delta", kind: "video", state: "in-progress", minutes: 12 },
            { id: "c", title: "Epsilon", kind: "quiz", state: "not-started" }
          ]
        },
        {
          id: "s2",
          title: "Zeta",
          lessons: [
            { id: "d", title: "Eta", kind: "lesson", state: "locked", lockedReason: "Theta" },
            { id: "e", title: "Iota", kind: "quiz", state: "locked" }
          ]
        }
      ],
      current: "b",
      open: ["s1", "s2"],
      onToggle: () => noop,
      href: (id) => `#${id}`,
      labels
    })
} satisfies LabelFixture
