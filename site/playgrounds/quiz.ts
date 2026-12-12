import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Quiz, QuizResult } from "#ui/quiz"
import type { QuizQuestionData } from "#ui/quiz-question"
import { playground } from "../playground.ts"

const layouts = ["one-at-a-time", "all"] as const
const results = ["none", "passed", "not passed"] as const

const questions: ReadonlyArray<QuizQuestionData> = [
  {
    id: "gel",
    kind: "single",
    prompt: "How long should you rub your hands with gel?",
    options: [{ id: "a", text: "5 seconds" }, { id: "b", text: "20 to 30 seconds" }, { id: "c", text: "2 minutes" }],
    correct: ["b"],
    explanation: "Twenty to thirty seconds covers every surface of both hands.",
    citation: { title: "Infection control policy", page: 3 }
  },
  {
    id: "sepsis",
    kind: "multiple",
    prompt: "Which of these are signs of sepsis?",
    options: [{ id: "a", text: "A high or low temperature" }, { id: "b", text: "Fast breathing" }, { id: "c", text: "A good appetite" }],
    correct: ["a", "b"],
    explanation: "A temperature out of range and fast breathing are both early signs."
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

const scored: Record<"passed" | "not passed", QuizResult> = {
  passed: { score: 2 / 3, passMark: 0.6, wrong: ["sepsis"] },
  "not passed": { score: 1 / 3, passMark: 0.6, wrong: ["gel", "doors"] }
}

const Message = UiSchema.TaggedEnum({
  Answered: { question: Schema.String, selected: Schema.Array(Schema.String) },
  Went: { index: Schema.Number },
  Submitted: {},
  Scored: {},
  Retried: {},
  Continued: {}
})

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

// The server's stand-in: a second of "Submitting", then the score.
const Score = Command.make("playground/QuizScore", {}, () => Effect.sleep("1 second").pipe(Effect.as(Message.Scored())))

// The answers and the place in the quiz live here, so the preview can be
// taken: Submit shows "Submitting" for a second, then the score. A result
// picked in the controls shows until Retry.
const Preview = Html.component({
  name: "PlaygroundQuizPreview",
  props: Schema.Struct({ layout: Schema.Literals(layouts), result: Schema.Literals(results), continues: Schema.Boolean }),
  model: Schema.Struct({
    answers: Schema.Record(Schema.String, Schema.Array(Schema.String)),
    current: Schema.Number,
    submitting: Schema.Boolean,
    scored: Schema.NullOr(QuizResult),
    retried: Schema.Boolean
  }),
  message: Message
}).make({
  init: () => ({ answers: {}, current: 0, submitting: false, scored: null, retried: false }),
  update: {
    Answered: ($, { question, selected }) => ({ ...$.model, answers: { ...$.model.answers, [question]: selected } }),
    Went: ($, { index }) => ({ ...$.model, current: index }),
    Submitted: ($) => $.set({ ...$.model, submitting: true }).run(Score.make({})),
    Scored: ($) => ({ ...$.model, submitting: false, scored: score($.model.answers) }),
    Retried: () => ({ answers: {}, current: 0, submitting: false, scored: null, retried: true }),
    Continued: ($) => $.model
  },
  view: (h, model) => {
    const picked = h.props.result === "none" || model.retried ? undefined : h.props.result
    const result = picked === undefined ? model.scored ?? undefined : scored[picked]
    return Quiz(h, {
      id: `quiz-playground-${h.props.layout}`,
      title: "Ward safety quiz",
      questions,
      layout: h.props.layout,
      current: model.current,
      answers: picked === undefined ? model.answers : { gel: ["a"], sepsis: ["a"], doors: ["t"] },
      ...(result === undefined ? {} : { result }),
      submitting: model.submitting,
      onAnswer: ({ questionId, selected }) => Message.Answered({ question: questionId, selected }),
      onGo: (index) => Message.Went({ index }),
      onSubmit: () => Message.Submitted(),
      onRetry: () => Message.Retried(),
      ...(h.props.continues ? { onContinue: () => Message.Continued() } : {}),
      class: "w-full max-w-lg"
    })
  }
})

export default playground({
  name: "quiz",
  controls: [
    { kind: "choice", name: "layout", label: "Layout", options: layouts, initial: "one-at-a-time" },
    { kind: "choice", name: "result", label: "Result", options: results, initial: "none" },
    { kind: "toggle", name: "continues", label: "Continue button", initial: true }
  ],
  render: (h, values) => {
    const layout = layouts.find((each) => each === values.text("layout")) ?? "one-at-a-time"
    const result = results.find((each) => each === values.text("result")) ?? "none"
    // A new layout or result starts the quiz again.
    return Preview(h, { key: `quiz-playground-preview-${layout}-${result}`, props: { layout, result, continues: values.on("continues") } })
  },
  code: (values) => {
    const result = values.text("result")
    return `Quiz(h, {
  id: "final-quiz",
  title: "Ward safety quiz",
  questions: model.questions,${values.text("layout") === "all" ? "\n  layout: \"all\"," : ""}
  current: model.current,
  answers: model.answers,${result === "none" ? "" : `\n  result: ${JSON.stringify(scored[result === "passed" ? "passed" : "not passed"])},`}
  submitting: model.submitting,
  onAnswer: ({ questionId, selected }) => Msg.Answered({ questionId, selected }),
  onGo: (index) => Msg.Went({ index }),
  onSubmit: () => Msg.Submitted(),
  onRetry: () => Msg.Retried()${values.on("continues") ? ",\n  onContinue: () => Msg.Continued()" : ""}
})`
  }
})
