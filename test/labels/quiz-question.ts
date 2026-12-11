import { QuizQuestion, type QuizQuestionData, QuizQuestionEditor, quizQuestionLabels } from "../../ui/quiz-question.ts"
import { type LabelFixture, noop } from "./fixture.ts"

const several: QuizQuestionData = {
  id: "several",
  kind: "multiple",
  prompt: "Lorem ipsum?",
  options: [{ id: "a", text: "Alpha" }, { id: "b", text: "Beta" }, { id: "c", text: "Gamma" }],
  correct: ["a", "c"],
  explanation: "Dolor sit amet.",
  citation: { title: "Handbook", page: 4 }
}

export default {
  component: "quiz-question",
  english: quizQuestionLabels,
  view: (h, labels) =>
    h.div.children(
      // Checked: a wrong pick, a right one and a missed one, then the explanation and source.
      QuizQuestion(h, { id: "checked", question: several, selected: ["a", "b"], checked: true, onSelect: () => noop, labels }),
      QuizQuestion(h, {
        id: "one",
        question: { ...several, id: "one", kind: "single", correct: ["c"] },
        selected: ["a"],
        checked: true,
        onSelect: () => noop,
        labels
      }),
      // Unchecked, numbered, with the Check button and the true and false options.
      QuizQuestion(h, {
        id: "practice",
        question: { ...several, id: "practice", kind: "true-false", options: [{ id: "t", text: "" }, { id: "f", text: "" }], correct: ["t"] },
        number: { current: 2, count: 5 },
        selected: [],
        checked: false,
        onSelect: () => noop,
        onCheck: () => noop,
        labels
      }),
      // Every problem but one, then the last.
      QuizQuestionEditor(h, {
        id: "broken",
        question: { id: "broken", kind: "single", prompt: "", options: [{ id: "x", text: "" }], correct: [] },
        onChange: () => noop,
        onNewOptionId: () => "new",
        labels
      }),
      QuizQuestionEditor(h, {
        id: "doubled",
        question: { ...several, id: "doubled", kind: "single", correct: ["a", "b"] },
        onChange: () => noop,
        onNewOptionId: () => "new",
        labels
      }),
      QuizQuestionEditor(h, {
        id: "binary",
        question: { ...several, id: "binary", kind: "true-false", options: [{ id: "t", text: "" }, { id: "f", text: "" }], correct: ["t"] },
        onChange: () => noop,
        onNewOptionId: () => "new",
        labels
      })
    )
} satisfies LabelFixture
