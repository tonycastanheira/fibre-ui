import { Quiz, quizLabels } from "../../ui/quiz.ts"
import type { QuizQuestionData } from "../../ui/quiz-question.ts"
import { type LabelFixture, noop } from "./fixture.ts"

const questions: ReadonlyArray<QuizQuestionData> = [
  { id: "a", kind: "single", prompt: "Lorem?", options: [{ id: "x", text: "Alpha" }, { id: "y", text: "Beta" }], correct: ["y"], explanation: "Dolor." },
  { id: "b", kind: "multiple", prompt: "Ipsum?", options: [{ id: "x", text: "Gamma" }, { id: "y", text: "Delta" }], correct: ["x"] },
  { id: "c", kind: "true-false", prompt: "Sit?", options: [{ id: "t", text: "" }, { id: "f", text: "" }], correct: ["t"] }
]

const common = { questions, onAnswer: () => noop, onGo: () => noop, onSubmit: () => noop, onRetry: () => noop }

export default {
  component: "quiz",
  english: quizLabels,
  view: (h, labels) =>
    h.div.children(
      // One at a time, on the middle question: Back, Next and the progress bar.
      Quiz(h, { ...common, id: "middle", title: "Amet", current: 1, answers: { b: ["x"] }, labels }),
      // The last question, submitting.
      Quiz(h, { ...common, id: "last", title: "Amet", current: 2, answers: { c: ["t"] }, submitting: true, labels }),
      // The last question, ready to submit.
      Quiz(h, { ...common, id: "ready", title: "Amet", current: 2, answers: { c: ["t"] }, labels }),
      // Results: one that passed with Continue, one that didn't with Retry.
      Quiz(h, {
        ...common,
        id: "passed",
        title: "Amet",
        current: 0,
        answers: { a: ["x"] },
        result: { score: 0.8, passMark: 0.7, wrong: ["a"] },
        onContinue: () => noop,
        labels
      }),
      Quiz(h, { ...common, id: "failed", title: "Amet", current: 0, answers: {}, result: { score: 0.2, passMark: 0.7, wrong: [] }, labels })
    )
} satisfies LabelFixture
