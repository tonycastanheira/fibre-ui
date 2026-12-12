import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Run } from "fibre-ui"
import type { OutlineSection } from "#ui/course-outline"
import { CoursePlayer } from "#ui/course-player"
import { playground } from "../playground.ts"

const layouts = ["auto", "wide", "narrow"] as const
const completions = ["mark-done", "quiz", "done"] as const

const sections: ReadonlyArray<OutlineSection> = [
  {
    id: "basics",
    title: "Recognising sepsis",
    lessons: [
      { id: "signs", title: "Early signs", kind: "lesson", state: "done", minutes: 6 },
      { id: "screening", title: "Screening tools", kind: "video", state: "in-progress", minutes: 9 },
      { id: "check", title: "Check yourself", kind: "quiz", state: "not-started", minutes: 5 }
    ]
  }
]

const lessons = sections.flatMap((section) => section.lessons)

const Message = UiSchema.TaggedEnum({
  Went: { lesson: Schema.String },
  ToggledSection: { id: Schema.String },
  ToggledTutor: {},
  ClosedTutor: {},
  Resized: { width: Schema.Number },
  Typed: { value: Schema.String },
  Ignored: {}
})

// The lesson, the outline's sections and the tutor live here. Marking done and
// exiting do nothing: the examples show them working.
const Preview = Html.component({
  name: "PlaygroundCoursePlayerPreview",
  props: Schema.Struct({
    layout: Schema.Literals(layouts),
    completion: Schema.Literals(completions),
    canComplete: Schema.Boolean
  }),
  model: Schema.Struct({
    lesson: Schema.String,
    open: Schema.Array(Schema.String),
    tutorOpen: Schema.Boolean,
    width: Schema.Number,
    draft: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ lesson: "screening", open: ["basics"], tutorOpen: false, width: 300, draft: "" }),
  update: {
    Went: ($, { lesson }) => ({ ...$.model, lesson }),
    ToggledSection: ($, { id }) => ({
      ...$.model,
      open: $.model.open.includes(id) ? $.model.open.filter((each) => each !== id) : [...$.model.open, id]
    }),
    ToggledTutor: ($) => ({ ...$.model, tutorOpen: !$.model.tutorOpen }),
    ClosedTutor: ($) => ({ ...$.model, tutorOpen: false }),
    Resized: ($, { width }) => ({ ...$.model, width }),
    Typed: ($, { value }) => ({ ...$.model, draft: value }),
    Ignored: ($) => $.model
  },
  view: (h, model) => {
    const index = Math.max(0, lessons.findIndex((lesson) => lesson.id === model.lesson))
    const lesson = lessons[index]!
    const before = lessons[index - 1]
    const after = lessons[index + 1]
    return h.div.class("h-[34rem] w-full overflow-hidden rounded-lg border").children(
      CoursePlayer(h, {
        id: "player-playground",
        role: "region",
        headingLevel: 3,
        layout: h.props.layout,
        lesson: {
          id: lesson.id,
          title: lesson.title,
          content: h.p.class("m-0 text-[14px] leading-relaxed").children(
            "The lesson goes here: text, a video or a quiz, drawn by the app."
          )
        },
        outline: {
          title: "Sepsis essentials",
          sections,
          current: lesson.id,
          open: model.open,
          onToggle: (id) => Message.ToggledSection({ id }),
          onSelect: (id) => Message.Went({ lesson: id })
        },
        tutor: {
          id: "tutor-player-playground",
          title: "Ask the sepsis tutor",
          run: Run.initial,
          draft: model.draft,
          suggestions: ["What is a red flag?"],
          sources: {},
          open: model.tutorOpen,
          width: model.width,
          onInput: (value) => Message.Typed({ value }),
          onSend: Message.Ignored(),
          onStop: Message.Ignored(),
          onSuggestion: () => Message.Ignored(),
          onOpenSource: () => Message.Ignored(),
          onClose: () => Message.ClosedTutor(),
          onResize: (width) => Message.Resized({ width })
        },
        onToggleTutor: Message.ToggledTutor(),
        ...(before === undefined ? {} : { previous: { title: before.title, onPress: Message.Went({ lesson: before.id }) } }),
        ...(after === undefined ? {} : { next: { title: after.title, onPress: Message.Went({ lesson: after.id }) } }),
        completion: h.props.completion,
        canComplete: h.props.canComplete,
        onMarkDone: Message.Ignored(),
        onTakeQuiz: Message.Ignored(),
        onExit: Message.Ignored()
      })
    )
  }
})

export default playground({
  name: "course-player",
  controls: [
    { kind: "choice", name: "layout", label: "Layout", options: layouts, initial: "auto" },
    { kind: "choice", name: "completion", label: "Completion", options: completions, initial: "mark-done" },
    { kind: "toggle", name: "canComplete", label: "Can complete", initial: true }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "course-player-playground-preview",
      props: {
        layout: layouts.find((each) => each === values.text("layout")) ?? "auto",
        completion: completions.find((each) => each === values.text("completion")) ?? "mark-done",
        canComplete: values.on("canComplete")
      }
    }),
  code: (values) => `CoursePlayer(h, {
  id: "player",${values.text("layout") === "auto" ? "" : `\n  layout: "${values.text("layout")}",`}
  lesson: { id: lesson.id, title: lesson.title, content: lessonView(h, lesson) },
  outline: { title: "Sepsis essentials", sections, current: lesson.id, open: model.open, onToggle, onSelect },
  tutor: { id: "tutor", title: "Ask the sepsis tutor", ...tutorOptions },
  onToggleTutor: Msg.ToggledTutor(),
  previous: { title: "Early signs", onPress: Msg.Went({ lesson: "signs" }) },
  next: { title: "Check yourself", onPress: Msg.Went({ lesson: "check" }) },
  completion: "${values.text("completion")}",${values.on("canComplete") ? "" : "\n  canComplete: false,"}
  onMarkDone: Msg.MarkedDone(),
  onTakeQuiz: Msg.TookQuiz(),
  onExit: Msg.Exited()
})`
})
