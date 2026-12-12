import { Schema } from "effect"
import type { AgUiSchema } from "effect/ai"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Run } from "fibre-ui"
import type { LessonState, OutlineSection } from "#ui/course-outline"
import { CoursePlayer } from "#ui/course-player"
import type { Source } from "#ui/sources"
import { VideoPlayer } from "#ui/video-player"
import video from "../../assets/hand-hygiene.mp4?url&no-inline"
import captions from "../../assets/hand-hygiene.en.vtt?url&no-inline"
import poster from "../../assets/hand-hygiene-poster.webp?url&no-inline"

export const meta = {
  title: "A video lesson",
  about:
    "A course with a video lesson: \"Mark as done\" waits until most of the video has been watched, while Next never waits. Moving to another lesson, from the outline or the buttons under it, moves focus to its heading. Make the window narrower than 1024px and the outline and the tutor become drawers."
}

const lessons: ReadonlyArray<{ readonly id: string; readonly title: string; readonly kind: "lesson" | "video" | "quiz"; readonly minutes: number }> = [
  { id: "why", title: "Why clean hands matter", kind: "lesson", minutes: 4 },
  { id: "moments", title: "The five moments", kind: "video", minutes: 1 },
  { id: "gel", title: "Gel or soap and water", kind: "lesson", minutes: 5 },
  { id: "check", title: "Check what you learned", kind: "quiz", minutes: 6 }
]

const sources: Readonly<Record<string, Source>> = {
  "1": {
    id: "policy",
    title: "Infection control policy",
    url: "#policy",
    page: 3,
    passage: "Clean your hands before touching a patient, before a clean or aseptic task, after body fluid exposure, after touching a patient, and after touching their surroundings."
  }
}

const Message = UiSchema.TaggedEnum({
  Went: { lesson: Schema.String },
  ToggledSection: { id: Schema.String },
  MarkedDone: {},
  TookQuiz: {},
  Watched: { watched: Schema.Number },
  Exited: {},
  ToggledTutor: {},
  ClosedTutor: {},
  Typed: { value: Schema.String },
  Sent: {},
  Asked: { text: Schema.String },
  Resized: { width: Schema.Number },
  Ignored: {}
})

const Model = Schema.Struct({
  lesson: Schema.String,
  open: Schema.Array(Schema.String),
  done: Schema.Array(Schema.String),
  watched: Schema.Number,
  exited: Schema.Boolean,
  tutorOpen: Schema.Boolean,
  width: Schema.Number,
  draft: Schema.String,
  run: Run.Run,
  turn: Schema.Number
})

type Model = typeof Model.Type

// A mock tutor that answers at once, citing the policy.
const ask = (model: Model, question: string): Model => {
  const text = question.trim()
  if (text === "") return model
  const turn = model.turn + 1
  const events: ReadonlyArray<AgUiSchema.Event> = [
    { type: "TEXT_MESSAGE_START", messageId: `u${turn}`, role: "user" },
    { type: "TEXT_MESSAGE_CONTENT", messageId: `u${turn}`, delta: text },
    { type: "TEXT_MESSAGE_END", messageId: `u${turn}` },
    { type: "TEXT_MESSAGE_START", messageId: `a${turn}`, role: "assistant" },
    {
      type: "TEXT_MESSAGE_CONTENT",
      messageId: `a${turn}`,
      delta: "Before touching a patient, before a clean task, after body fluids, after touching a patient and after touching their surroundings [1]."
    },
    { type: "TEXT_MESSAGE_END", messageId: `a${turn}` }
  ]
  return { ...model, draft: "", turn, run: Run.applyAll(events, model.run) }
}

const Demo = Html.component({ name: "ExampleCoursePlayerVideo", model: Model, message: Message }).make({
  init: () => ({
    lesson: "moments",
    open: ["start"],
    done: ["why"],
    watched: 0,
    exited: false,
    tutorOpen: false,
    width: 320,
    draft: "",
    run: Run.initial,
    turn: 0
  }),
  update: {
    Went: ($, { lesson }) => ({ ...$.model, lesson }),
    ToggledSection: ($, { id }) => ({
      ...$.model,
      open: $.model.open.includes(id) ? $.model.open.filter((each) => each !== id) : [...$.model.open, id]
    }),
    MarkedDone: ($) => ({ ...$.model, done: [...$.model.done, $.model.lesson] }),
    TookQuiz: ($) => $.model,
    // Keep the most ever watched: a later report never takes it back.
    Watched: ($, { watched }) => ({ ...$.model, watched: Math.max($.model.watched, watched) }),
    Exited: ($) => ({ ...$.model, exited: true }),
    ToggledTutor: ($) => ({ ...$.model, tutorOpen: !$.model.tutorOpen }),
    ClosedTutor: ($) => ({ ...$.model, tutorOpen: false }),
    Typed: ($, { value }) => ({ ...$.model, draft: value }),
    Sent: ($) => ask($.model, $.model.draft),
    Asked: ($, { text }) => ask($.model, text),
    Resized: ($, { width }) => ({ ...$.model, width }),
    Ignored: ($) => $.model
  },
  view: (h, model) => {
    const index = Math.max(0, lessons.findIndex((lesson) => lesson.id === model.lesson))
    const lesson = lessons[index]!
    const before = lessons[index - 1]
    const after = lessons[index + 1]
    const state = (id: string): LessonState => (model.done.includes(id) ? "done" : id === lesson.id ? "in-progress" : "not-started")
    const sections: ReadonlyArray<OutlineSection> = [
      { id: "start", title: "Clean hands", lessons: lessons.map((each) => ({ ...each, state: state(each.id) })) }
    ]

    const content = lesson.kind === "video"
      ? h.div.class("grid gap-3").children(
        VideoPlayer(h, {
          key: "course-player-video",
          props: {
            src: video,
            title: lesson.title,
            poster,
            captions: [{ src: captions, language: "en", label: "English" }],
            transcript: [
              { start: 0, end: 2, text: "Clean your hands before you touch a patient." },
              { start: 2, end: 4, text: "Clean them again before a clean or aseptic task." },
              { start: 4, end: 6, text: "And after any risk of contact with body fluids." },
              { start: 6, end: 8, text: "Last, clean them when you leave the patient's bedside." }
            ],
            reportEvery: 2
          },
          onEmit: {
            Progress: ({ watched }) => Message.Watched({ watched }),
            Ended: () => Message.Ignored(),
            Failed: () => Message.Ignored()
          }
        }),
        h.p.class("m-0 text-[14px] leading-relaxed text-muted-foreground").children(
          "Watch most of the video to mark it as done."
        )
      )
      : h.p.class("m-0 text-[14px] leading-relaxed").children(
        lesson.kind === "quiz"
          ? "Six questions on the five moments. You need 80% to pass."
          : "Clean hands are the simplest way to stop infections spreading on the ward. This lesson covers when to clean them, and how."
      )

    return h.div.class("h-[40rem] w-full overflow-hidden rounded-lg border").children(
      CoursePlayer(h, {
        id: "player-video",
        role: "region",
        headingLevel: 4,
        lesson: {
          id: lesson.id,
          title: lesson.title,
          content: model.exited
            ? h.div.class("grid gap-3").children(
              h.p.class("m-0 rounded-md border bg-muted px-3 py-2").attr("role", "status").children(
                "You chose Exit course. A real app goes back to the course list."
              ),
              content
            )
            : content
        },
        outline: {
          title: "Clean hands on the ward",
          sections,
          current: lesson.id,
          open: model.open,
          onToggle: (id) => Message.ToggledSection({ id }),
          onSelect: (id) => Message.Went({ lesson: id })
        },
        tutor: {
          id: "tutor-player-video",
          title: "Ask about clean hands",
          run: model.run,
          draft: model.draft,
          suggestions: ["When should I clean my hands?"],
          sources,
          open: model.tutorOpen,
          width: model.width,
          onInput: (value) => Message.Typed({ value }),
          onSend: Message.Sent(),
          onStop: Message.Ignored(),
          onSuggestion: (text) => Message.Asked({ text }),
          onOpenSource: () => Message.Ignored(),
          onClose: () => Message.ClosedTutor(),
          onResize: (width) => Message.Resized({ width })
        },
        onToggleTutor: Message.ToggledTutor(),
        ...(before === undefined ? {} : { previous: { title: before.title, onPress: Message.Went({ lesson: before.id }) } }),
        ...(after === undefined ? {} : { next: { title: after.title, onPress: Message.Went({ lesson: after.id }) } }),
        completion: model.done.includes(lesson.id) ? "done" : lesson.kind === "quiz" ? "quiz" : "mark-done",
        canComplete: lesson.kind !== "video" || model.watched >= 0.75,
        onMarkDone: Message.MarkedDone(),
        onTakeQuiz: Message.TookQuiz(),
        onExit: Message.Exited()
      })
    )
  }
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "course-player-video" })
