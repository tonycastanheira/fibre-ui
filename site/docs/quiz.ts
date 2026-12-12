import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "The quiz at the end of a course or a section, which the learner must pass to complete it.",
    "Several questions answered one at a time, with Back and Next, on a phone or in a narrow panel.",
    "A short quiz shown all on one page, with `layout: \"all\"`, where the learner can see every question at once."
  ],
  whenNotToUse: [
    { text: "One question inside a lesson, checked on its own.", instead: "quiz-question" },
    { text: "Steps of a form or a setup flow, which have no right answers.", instead: "stepper" },
    { text: "A survey or a feedback form with no score.", instead: "radio-group" }
  ],
  usage: `
import { Quiz, QuizResult } from "#ui/quiz"
import { QuizQuestionData } from "#ui/quiz-question"

// In the model: \`questions: Schema.Array(QuizQuestionData)\`, \`current: Schema.Number\`,
// \`answers: Schema.Record(Schema.String, Schema.Array(Schema.String))\`,
// \`submitting: Schema.Boolean\` and \`result: Schema.NullOr(QuizResult)\`.

Quiz(h, {
  id: "final-quiz",
  title: "Fire safety quiz",
  questions: model.questions,
  current: model.current,
  answers: model.answers,
  ...(model.result === null ? {} : { result: model.result }),
  submitting: model.submitting,
  onAnswer: ({ questionId, selected }) => Msg.Answered({ questionId, selected }),
  onGo: (index) => Msg.Went({ index }),
  onSubmit: () => Msg.Submitted(),      // send the answers; the server returns the result
  onRetry: () => Msg.Retried(),         // clear the answers and the result
  onContinue: () => Msg.Continued()
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves through the question's options, then Back and Next, or Submit. Back, Next and Submit are buttons." },
    { keys: ["Enter"], action: "On Back, Next or Submit, presses it. Focus then moves to the new question's legend, or to the result's heading when the result arrives." },
    { keys: ["Space"], action: "Picks the focused radio or ticks the focused checkbox, and presses a focused button." },
    { keys: ["ArrowDown"], action: "In a one-answer or true-or-false question, moves to the next option and picks it. `ArrowUp` moves back." },
    { keys: ["Enter"], action: "On a link to an unanswered question, in the all-at-once layout, moves focus to that question's legend." }
  ],
  accessibility: [
    "The quiz is a `section` with its title as a heading. Each question is a `quiz-question`: a `fieldset` whose `legend` holds \"Question 2 of 5\" and the prompt.",
    "When the question changes, focus moves to its legend, so a screen reader reads the new question at once. When the result arrives, focus moves to the result's heading, which is read out: \"Passed\" or \"Not passed yet\".",
    "The score and the pass mark are text, such as \"Your score: 80%\". The ring beside them repeats the score and is hidden from screen readers, so it is heard once.",
    "Passed and not passed differ by their words and their icon, not only by the colour.",
    "Next and Submit stay focusable while the question has no answer, with `aria-disabled=\"true\"`, so a screen reader still finds them. Back does the same on the first question.",
    "While `submitting`, Submit shows a spinner and says \"Submitting\", with `aria-disabled=\"true\"`, and sends nothing more.",
    "In the all-at-once layout, Submit with questions left lists them as links, and focus moves to the sentence above them, which says how many. Each link moves focus to its question's legend.",
    "The one-at-a-time layout has a progress bar named \"Quiz progress\", whose value says \"Question 2 of 5\"."
  ],
  motion: "The progress bar's fill and the score ring ease to their new value over the theme's slow duration. Radios use the kit's own short transition. With `prefers-reduced-motion: reduce` nothing moves.",
  responsive: "The quiz fills its container. Back and Next sit at either end of one row and wrap under each other only when the labels can't fit. Long prompts, options and Portuguese labels wrap. The score ring and its text wrap onto two lines on a narrow screen. Every button, radio and link has a press area of at least 24px.",
  aiNotes: [
    "The quiz holds no answers: keep `answers` and `current` in the model, and store what `onAnswer` and `onGo` send.",
    "Never score in the browser. Send the answers `onSubmit`, set `submitting` until the server replies, then pass its `result`. `score` and `passMark` run from 0 to 1, not 0 to 100.",
    "`result.wrong` lists question ids; each is shown again, checked, with its explanation. Leave it empty to show no review.",
    "On `onRetry`, clear `answers`, set `current` to 0 and drop `result`.",
    "Leave `onContinue` out when there is nothing after the quiz: no Continue button is shown.",
    "With no `questions`, the quiz shows its title and `labels.empty`, \"This quiz has no questions yet.\", with no progress bar or buttons.",
    "Don't move focus yourself when `current` or `result` changes: the quiz does it.",
    "Translate with `labels`, including `labels.question` for each question's own text, and set `locale` so the percentages and plurals follow the language."
  ],
  related: ["quiz-question", "progress", "progress-ring", "stepper"]
} satisfies Doc
