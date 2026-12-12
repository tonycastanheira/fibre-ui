import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { QuizQuestion, QuizQuestionData, QuizQuestionEditor } from "#ui/quiz-question"
import { playground } from "../playground.ts"

const modes = ["learner", "editor"] as const
const kinds = ["single", "multiple", "true-false"] as const

const questions: Record<(typeof kinds)[number], QuizQuestionData> = {
  single: {
    id: "single",
    kind: "single",
    prompt: "How long should you rub your hands with gel?",
    options: [{ id: "a", text: "5 seconds" }, { id: "b", text: "20 to 30 seconds" }, { id: "c", text: "2 minutes" }],
    correct: ["b"],
    explanation: "Twenty to thirty seconds covers every surface of both hands.",
    citation: { title: "Infection control policy", page: 3 }
  },
  multiple: {
    id: "multiple",
    kind: "multiple",
    prompt: "Which of these are signs of sepsis?",
    options: [{ id: "a", text: "A high or low temperature" }, { id: "b", text: "Fast breathing" }, { id: "c", text: "A good appetite" }],
    correct: ["a", "b"],
    explanation: "A temperature out of range and fast breathing are both early signs.",
    citation: { title: "Sepsis pathway" }
  },
  "true-false": {
    id: "true-false",
    kind: "true-false",
    prompt: "A fire door may be propped open on a busy shift.",
    options: [{ id: "t", text: "True" }, { id: "f", text: "False" }],
    correct: ["f"],
    explanation: "Fire doors must stay shut, or smoke spreads through the ward."
  }
}

const Kind = Schema.Literals(kinds)

const Message = UiSchema.TaggedEnum({ Selected: { selected: Schema.Array(Schema.String) }, Checked: {}, Edited: { question: QuizQuestionData } })

let made = 0

// The learner's choice and the edited question live here, so the preview
// can be answered and edited. Its key holds the kind and the Checked
// control, so changing either starts again.
const Preview = Html.component({
  name: "PlaygroundQuizQuestionPreview",
  props: Schema.Struct({ editor: Schema.Boolean, kind: Kind, numbered: Schema.Boolean, practice: Schema.Boolean, checked: Schema.Boolean }),
  model: Schema.Struct({ selected: Schema.Array(Schema.String), checked: Schema.Boolean, question: Schema.NullOr(QuizQuestionData) }),
  message: Message
}).make({
  init: () => ({ selected: [], checked: false, question: null }),
  update: {
    Selected: ($, { selected }) => ({ ...$.model, selected }),
    Checked: ($) => ({ ...$.model, checked: true }),
    Edited: ($, { question }) => ({ ...$.model, question })
  },
  view: (h, model) => {
    const question = model.question !== null && model.question.id === h.props.kind ? model.question : questions[h.props.kind]
    return h.props.editor
      ? QuizQuestionEditor(h, {
        id: `quiz-question-playground-editor-${h.props.kind}`,
        question,
        onChange: (edited) => Message.Edited({ question: { ...edited, id: h.props.kind } }),
        onNewOptionId: () => `option-${++made}`,
        class: "w-full max-w-lg"
      })
      : QuizQuestion(h, {
        id: `quiz-question-playground-${h.props.kind}`,
        question,
        ...(h.props.numbered ? { number: { current: 2, count: 5 } } : {}),
        selected: model.selected.filter((id) => question.options.some((option) => option.id === id)),
        checked: h.props.checked || model.checked,
        onSelect: (selected) => Message.Selected({ selected }),
        ...(h.props.practice ? { onCheck: () => Message.Checked() } : {}),
        class: "w-full max-w-md"
      })
  }
})

export default playground({
  name: "quiz-question",
  controls: [
    { kind: "choice", name: "mode", label: "Mode", options: modes, initial: "learner" },
    { kind: "choice", name: "kind", label: "Kind", options: kinds, initial: "single" },
    { kind: "toggle", name: "numbered", label: "Number", initial: true },
    { kind: "toggle", name: "practice", label: "Check button", initial: true },
    { kind: "toggle", name: "checked", label: "Checked", initial: false }
  ],
  render: (h, values) => {
    const kind = kinds.find((each) => each === values.text("kind")) ?? "single"
    return Preview(h, {
      // A new kind, or turning Checked off, starts the learner's answer again.
      key: `quiz-question-playground-preview-${kind}-${values.on("checked") ? "checked" : "open"}`,
      props: {
        editor: values.text("mode") === "editor",
        kind,
        numbered: values.on("numbered"),
        practice: values.on("practice"),
        checked: values.on("checked")
      }
    })
  },
  code: (values) => {
    const kind = values.text("kind")
    if (values.text("mode") === "editor") {
      return `// question.kind is ${JSON.stringify(kind)}
QuizQuestionEditor(h, {
  id: "q1-editor",
  question: model.question,
  onChange: (question) => Msg.Edited({ question }),
  onNewOptionId: () => crypto.randomUUID()
})`
    }
    return `// question.kind is ${JSON.stringify(kind)}
QuizQuestion(h, {
  id: "q1",
  question: model.question,${values.on("numbered") ? "\n  number: { current: 2, count: 5 }," : ""}
  selected: model.selected,
  checked: ${values.on("checked") ? "true" : "model.checked"},
  onSelect: (selected) => Msg.Selected({ selected })${values.on("practice") ? ",\n  onCheck: () => Msg.Checked()" : ""}
})`
  }
})
