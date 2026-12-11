import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Quiz, QuizResult } from "#ui/quiz"
import type { QuizQuestionData } from "#ui/quiz-question"

export const meta = {
  title: "One question at a time",
  about: "Next waits for an answer and becomes Submit on the last question. Here the scoring is faked in place of a server; the result shows the score, the pass mark and each wrong answer explained, with Retry or Continue."
}

const questions: ReadonlyArray<QuizQuestionData> = [
  {
    id: "handover",
    kind: "single",
    prompt: "When should a handover note be written?",
    options: [
      { id: "start", text: "At the start of the next shift" },
      { id: "end", text: "Before the end of your shift" },
      { id: "week", text: "Once a week, for every patient" }
    ],
    correct: ["end"],
    explanation: "The next team needs it before they start, while you are still there to answer questions.",
    citation: { title: "Ward handbook", page: 12 }
  },
  {
    id: "checks",
    kind: "multiple",
    prompt: "Which of these need a second person to check them?",
    options: [
      { id: "controlled", text: "Controlled drugs" },
      { id: "water", text: "A jug of water" },
      { id: "blood", text: "Blood products" }
    ],
    correct: ["controlled", "blood"],
    explanation: "Both are checked by two people at the bedside before they are given."
  },
  {
    id: "doors",
    kind: "true-false",
    prompt: "A fire door may be propped open on a busy shift.",
    options: [{ id: "t", text: "" }, { id: "f", text: "" }],
    correct: ["f"],
    explanation: "Fire doors must stay shut, or smoke spreads through the ward."
  }
]

// Stands in for the server, which scores the answers in a real app.
const score = (answers: Readonly<Record<string, ReadonlyArray<string>>>): QuizResult => {
  const wrong = questions
    .filter((question) => {
      const given = answers[question.id] ?? []
      return given.length !== question.correct.length || given.some((id) => !question.correct.includes(id))
    })
    .map((question) => question.id)
  return { score: (questions.length - wrong.length) / questions.length, passMark: 0.6, wrong }
}

const Message = UiSchema.TaggedEnum({
  Answered: { question: Schema.String, selected: Schema.Array(Schema.String) },
  Went: { index: Schema.Number },
  Submitted: {},
  Retried: {},
  Continued: {}
})

const Demo = Html.component({
  name: "ExampleQuizOneAtATime",
  model: Schema.Struct({
    answers: Schema.Record(Schema.String, Schema.Array(Schema.String)),
    current: Schema.Number,
    result: Schema.NullOr(QuizResult),
    done: Schema.Boolean
  }),
  message: Message
}).make({
  init: () => ({ answers: {}, current: 0, result: null, done: false }),
  update: {
    Answered: ($, { question, selected }) => ({ ...$.model, answers: { ...$.model.answers, [question]: selected } }),
    Went: ($, { index }) => ({ ...$.model, current: index }),
    Submitted: ($) => ({ ...$.model, result: score($.model.answers) }),
    Retried: () => ({ answers: {}, current: 0, result: null, done: false }),
    Continued: ($) => ({ ...$.model, done: true })
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-lg gap-3").children(
      Quiz(h, {
        id: "quiz-one-at-a-time",
        title: "Ward safety quiz",
        questions,
        current: model.current,
        answers: model.answers,
        ...(model.result === null ? {} : { result: model.result }),
        onAnswer: ({ questionId, selected }) => Message.Answered({ question: questionId, selected }),
        onGo: (index) => Message.Went({ index }),
        onSubmit: () => Message.Submitted(),
        onRetry: () => Message.Retried(),
        onContinue: () => Message.Continued(),
        locale: "en-GB"
      }),
      model.done ? h.p.class("m-0 text-[13px] text-muted-foreground").attr("role", "status").children("On to the next lesson.") : ""
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "quiz-one-at-a-time" })
