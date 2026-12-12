import { Run } from "../../src/index.ts"
import { courseOutlineLabels } from "../../ui/course-outline.ts"
import { CoursePlayer, coursePlayerLabels } from "../../ui/course-player.ts"
import { tutorPanelLabels } from "../../ui/tutor-panel.ts"
import { fake, type LabelFixture, noop } from "./fixture.ts"

// The outline and the tutor take their own labels: faked here too, so their
// English words ("Done", "Close") aren't taken for the player's.
const common = (id: string) => ({
  id,
  lesson: { id: `${id}-l2`, title: "Lorem", content: "Ipsum." },
  outline: {
    title: `Dolor ${id}`,
    sections: [{ id: "s", title: "Sit", lessons: [{ id: `${id}-l2`, title: "Lorem", kind: "lesson", state: "in-progress" }] }],
    current: `${id}-l2`,
    open: ["s"],
    onToggle: () => noop,
    onSelect: () => noop,
    labels: fake(courseOutlineLabels)
  },
  tutor: {
    id: `${id}-tutor`,
    title: `Amet ${id}`,
    run: Run.initial,
    draft: "",
    sources: {},
    open: true,
    width: 320,
    onInput: () => noop,
    onSend: noop,
    onStop: noop,
    onSuggestion: () => noop,
    onOpenSource: () => noop,
    onClose: () => noop,
    onResize: () => noop,
    labels: fake(tutorPanelLabels)
  },
  onToggleTutor: noop,
  previous: { title: "Consectetur", onPress: noop },
  next: { title: "Adipiscing", onPress: noop },
  onMarkDone: noop,
  onTakeQuiz: noop,
  onExit: noop,
  layout: "wide",
  role: "region"
} as const)

export default {
  component: "course-player",
  english: coursePlayerLabels,
  view: (h, labels) =>
    h.div.children(
      CoursePlayer(h, { ...common("a"), completion: "mark-done", labels }),
      CoursePlayer(h, { ...common("b"), completion: "quiz", labels }),
      CoursePlayer(h, { ...common("c"), completion: "done", labels })
    )
} satisfies LabelFixture
