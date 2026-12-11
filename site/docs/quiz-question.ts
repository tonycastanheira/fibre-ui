import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "One multiple-choice question in a lesson: one answer, several answers, or true or false, with feedback once it is checked.",
    "A practice question the learner checks on their own, with `onCheck`, which shows a \"Check answer\" button.",
    "Writing or editing a question in a course editor, with `QuizQuestionEditor`, and blocking publishing on `quizQuestionProblems`."
  ],
  whenNotToUse: [
    { text: "A choice that has no right answer, such as a setting or a survey.", instead: "radio-group" },
    { text: "Several choices that aren't a test, such as filters.", instead: "checkbox-group" },
    { text: "Cards with a title and a description to pick between.", instead: "choice-cards" },
    { text: "Free-text answers. A question here always has options." }
  ],
  usage: `
import { QuizQuestion, QuizQuestionData, QuizQuestionEditor } from "#ui/quiz-question"

// In the model: \`question: QuizQuestionData\`, \`selected: Schema.Array(Schema.String)\`
// and \`checked: Schema.Boolean\`.
// In the messages: \`Selected: { selected: Schema.Array(Schema.String) }\`, \`Checked: {}\`
// and \`Edited: { question: QuizQuestionData }\`.

// The learner answers it.
QuizQuestion(h, {
  id: "q1",
  question: model.question,
  selected: model.selected,
  checked: model.checked,
  onSelect: (selected) => Msg.Selected({ selected }),
  onCheck: () => Msg.Checked()
})

// The admin writes it.
QuizQuestionEditor(h, {
  id: "q1-editor",
  question: model.question,
  onChange: (question) => Msg.Edited({ question }),
  onNewOptionId: () => crypto.randomUUID()
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves into the question's options, then to the Check button. A one-answer question is one Tab stop; each checkbox is its own." },
    { keys: ["ArrowDown"], action: "In a one-answer or true-or-false question, moves to the next option and picks it. `ArrowUp` moves back; both wrap." },
    { keys: ["Space"], action: "Picks the focused radio, or ticks the focused checkbox." },
    { keys: ["Enter"], action: "In the editor, in the last option's field, adds an empty option and moves focus into it. In the other option fields it does nothing." },
    { keys: ["ArrowRight"], action: "In the editor, on the question type, moves to the next type and picks it. `ArrowLeft` moves back." },
    { keys: ["Space"], action: "In the editor, on an option's handle, picks it up to move with the arrow keys, as `sortable-list` does. `Enter` drops it and `Escape` cancels." }
  ],
  accessibility: [
    "Each question is a `fieldset` whose `legend` is the prompt, with its number before it when `number` is given. The radios or checkboxes are a group named by the prompt; \"Choose all that apply\" describes a several-answer group.",
    "The legend can take focus: `quizQuestionRefs(id).legend` names it, so a quiz can move focus there when the question changes.",
    "Nothing in the page says which option is right before `checked`: no attribute, no hidden text. The correct ids are read only once it is checked.",
    "Once checked, the inputs are disabled and each chosen option says \"Correct\" or \"Incorrect\", and each right option the learner missed says \"Correct answer\". Each is an icon and a word, in the success or destructive colour, so the state never rests on colour alone.",
    "The result is said once, through a polite live region that is on the page from the start: \"Correct\", or \"Incorrect. The correct answer is Cedar.\" Several right answers are joined with `Intl.ListFormat` in `locale`.",
    "The Check button stays focusable while nothing is chosen, with `aria-disabled=\"true\"`, so a screen reader still finds it.",
    "In the editor every field has a visible label. Each option's field is named \"Option 1\", \"Option 2\"…; its toggle \"Mark option 1 correct\" with `aria-pressed`; its remove button \"Remove option 1\". Removing an option moves focus to the option now in its place.",
    "Switching to true or false asks first, in place: the question is a `role=\"alert\"`, so it is read out, and focus goes back to the question type afterwards. It never uses `window.confirm`.",
    "The editor lists its problems under the fields, each with an icon and a sentence, and marks an empty prompt or option with `aria-invalid`."
  ],
  motion: "Nothing moves but the kit's own transitions: a radio's dot grows in over the theme's fast duration, and an option being moved shows its landing line. With `prefers-reduced-motion: reduce` they are instant.",
  responsive: "The question fills its container. Long options and Portuguese labels wrap; the feedback after an option wraps under it on a narrow screen. Radios and checkboxes have a 24px press area, and a press on an option's text picks it. In the editor each option row keeps its field, toggle and remove button on one line down to 360px, and the question type scrolls sideways if it can't fit.",
  aiNotes: [
    "Keep the question as `QuizQuestionData` in the model: it is a Schema. Store the whole question `onChange` sends; never edit it in place.",
    "A true-or-false question has exactly two options: the first is True, the second False. Their `text` isn't shown; the `true` and `false` labels are.",
    "Pass `checked: true` only after the answer is checked. Don't add the correct ids to the DOM yourself, such as in a `data-` attribute.",
    "Leave `onCheck` out inside a quiz, which checks every question on submit.",
    "`onNewOptionId` must return a new id each call. The editor calls it once per added option and twice when switching to true or false.",
    "Block publishing while `quizQuestionProblems(question)` is not empty. Turn each problem's `code` into your own message if the editor's aren't enough.",
    "Give every question and editor on a page its own `id`: element ids and focus refs start with it."
  ],
  related: ["radio-group", "checkbox-group", "segmented-control", "sortable-list", "choice-cards"]
} satisfies Doc
