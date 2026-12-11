import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Quiz, type QuizResult } from "#ui/quiz"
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
  Retried: {},
  Continued: {}
})

// The answers and the place in the quiz live here, so the preview can be
// taken. Submit stays "submitting": there is no server to score it.
const Preview = Html.component({
  name: "PlaygroundQuizPreview",
  props: Schema.Struct({ layout: Schema.Literals(layouts), result: Schema.Literals(results), continues: Schema.Boolean }),
  model: Schema.Struct({
    answers: Schema.Record(Schema.String, Schema.Array(Schema.String)),
    current: Schema.Number,
    submitting: Schema.Boolean
  }),
  message: Message
}).make({
  init: () => ({ answers: {}, current: 0, submitting: false }),
  update: {
    Answered: ($, { question, selected }) => ({ ...$.model, answers: { ...$.model.answers, [question]: selected } }),
    Went: ($, { index }) => ({ ...$.model, current: index }),
    Submitted: ($) => ({ ...$.model, submitting: true }),
    Retried: () => ({ answers: {}, current: 0, submitting: false }),
    Continued: ($) => $.model
  },
  view: (h, model) => {
    const result = h.props.result
    return Quiz(h, {
      id: `quiz-playground-${h.props.layout}`,
      title: "Ward safety quiz",
      questions,
      layout: h.props.layout,
      current: model.current,
      answers: result === "none" ? model.answers : { gel: ["a"], sepsis: ["a"], doors: ["t"] },
      ...(result === "none" ? {} : { result: scored[result] }),
      submitting: result === "none" && model.submitting,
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
  render: (h, values) =>
    Preview(h, {
      key: "quiz-playground-preview",
      props: {
        layout: layouts.find((each) => each === values.text("layout")) ?? "one-at-a-time",
        result: results.find((each) => each === values.text("result")) ?? "none",
        continues: values.on("continues")
      }
    }),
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
