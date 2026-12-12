import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "The learner's course screen: the outline, the lesson and the tutor on one page, with the way to the next lesson.",
    "Any screen that steps through a sequence of pages in order, with a list of them beside and a helper to ask."
  ],
  whenNotToUse: [
    { text: "A course's overview page, before the learner starts.", instead: "course-outline" },
    { text: "A chat beside other content, without lessons.", instead: "tutor-panel" },
    { text: "An app's own frame, with navigation and a page.", instead: "app-shell" }
  ],
  usage: `
import { CoursePlayer } from "#ui/course-player"

// In the model: the lesson's id, the outline's open sections, and the tutor's
// open, width, draft and run. The player keeps only its column and drawer.
CoursePlayer(h, {
  id: "player",
  lesson: { id: lesson.id, title: lesson.title, content: lessonView(h, lesson) },
  outline: {
    title: "Hand hygiene",
    sections: model.sections,
    current: lesson.id,
    open: model.openSections,
    onToggle: (id) => Msg.ToggledSection({ id }),
    onSelect: (id) => Msg.Went({ lesson: id })
  },
  tutor: {
    id: "tutor",
    title: "Ask about this lesson",
    run: model.run,
    draft: model.draft,
    sources: model.sources,
    open: model.tutorOpen,
    width: model.tutorWidth,
    onInput: (value) => Msg.Typed({ value }),
    onSend: Msg.Sent(),
    onStop: Msg.Stopped(),
    onSuggestion: (text) => Msg.Asked({ text }),
    onOpenSource: (source) => Msg.OpenedSource({ source }),
    onClose: () => Msg.ClosedTutor(),
    onResize: (width) => Msg.ResizedTutor({ width })
  },
  onToggleTutor: Msg.ToggledTutor(),
  previous: { title: "Why hands matter", onPress: Msg.Went({ lesson: "why" }) },
  next: { title: "Check yourself", onPress: Msg.Went({ lesson: "quiz" }) },
  completion: lesson.done ? "done" : "mark-done",
  onMarkDone: Msg.MarkedDone({ lesson: lesson.id }),
  onExit: Msg.Exited()
})`,
  keyboard: [
    { keys: ["Tab"], action: "Starts with \"Skip to the lesson\", then moves through the top bar, the outline, the lesson, the buttons under it and the tutor." },
    { keys: ["Enter"], action: "On the top bar's outline button: folds the column away and back on a wide screen, or opens the outline drawer on a narrow one." },
    { keys: ["Escape"], action: "Closes the outline drawer, and the tutor's drawer, and focus goes back to the button that opened it." },
    { keys: ["Ctrl+J", "⌘+J"], action: "Opens and closes the tutor, once the app binds `tutorPanelShortcut`." }
  ],
  accessibility: [
    "The lesson is the page's `main`, named by its `h1`, the lesson's title. Pass `role: \"region\"` when the player sits inside another page's `main`; the tutor then becomes a `region` too.",
    "Moving to another lesson moves focus to the new lesson's heading, so a screen reader starts reading it from the top. A lesson picked in the outline drawer closes the drawer first.",
    "The outline is a `nav` named after the course, and the tutor a `complementary` landmark named by its title, beside `main`, not in it.",
    "The top bar's buttons say whether the outline and the tutor are open with `aria-expanded`. On a phone they show only their icons, but keep their words for a screen reader.",
    "Closing the tutor, from its own close button or Escape, gives focus back to the top bar's tutor button. The player does this itself.",
    "\"Done\" is a tick and the word, never colour alone. A blocked completion button stays focusable with `aria-disabled`, so a screen reader still finds it.",
    "Previous and Next are named by their direction and the lesson's title, such as \"Next Check yourself\"."
  ],
  motion: "The drawers slide in from their edge. With `prefers-reduced-motion: reduce` they appear without sliding. The column folds at once.",
  responsive: "From 1024px wide: the outline is a 280px column on the start side, the lesson sits in the middle at most 720px wide, and the tutor is beside it, 280 to 560px. Narrower, the outline is a drawer from the start edge and the tutor a drawer from the bottom, both opened from the top bar. On a phone the top bar's buttons show only icons, the completion button spans the width, and Previous and Next share a row. Pass `layout: \"wide\"` or `\"narrow\"` to fix one.",
  aiNotes: [
    "Give the player a height, such as `h-dvh`, so the lesson scrolls inside it rather than the page growing.",
    "`lesson.id` changing is what moves focus to the heading. Change it whenever another lesson shows, from the outline, Previous or Next.",
    "Never block Next. Block completion with `canComplete: false`, such as until the video has been watched.",
    "`completion: \"quiz\"` sends `onTakeQuiz`; `\"mark-done\"` sends `onMarkDone`; `\"done\"` shows a tick and no button.",
    "The outline and the tutor take their own options, labels and locale as `CourseOutline` and `TutorPanel` do. Don't set the outline's `id` or the tutor's `layout` and `role` unless you mean to: the player sets them.",
    "Pass `onToggleTutor` to flip the tutor's `open`; there is no need to run `tutorPanelReturnFocus`.",
    "Pass `onExit`, `exitHref` or both for \"Exit course\". With neither, the bar has no exit.",
    "For another language, pass `labels` to the player and to the outline and the tutor in their options."
  ],
  related: ["course-outline", "tutor-panel", "video-player", "app-shell", "drawer"]
} satisfies Doc
