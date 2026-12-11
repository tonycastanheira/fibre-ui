import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { QuizQuestion, QuizQuestionData, QuizQuestionEditor, quizQuestionProblems } from "#ui/quiz-question"

export const meta = {
  title: "Writing a question",
  about: "`QuizQuestionEditor` sends the whole question on every edit. Press Enter in the last option to add one. Beside it, the learner's view of the same question, and whether it is ready to publish."
}

const Message = UiSchema.TaggedEnum({ Edited: { question: QuizQuestionData }, Selected: { selected: Schema.Array(Schema.String) } })

let made = 0

const Demo = Html.component({
  name: "ExampleQuizQuestionEditor",
  model: Schema.Struct({ question: QuizQuestionData, selected: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({
    question: {
      id: "masks",
      kind: "single",
      prompt: "Which mask protects against airborne infections?",
      options: [{ id: "surgical", text: "A surgical mask" }, { id: "ffp3", text: "An FFP3 respirator" }],
      correct: ["ffp3"],
      explanation: "An FFP3 respirator filters fine particles; a surgical mask stops splashes."
    },
    selected: []
  }),
  update: {
    Edited: ($, { question }) => ({ ...$.model, question }),
    Selected: ($, { selected }) => ({ ...$.model, selected })
  },
  view: (h, model) => {
    const ready = quizQuestionProblems(model.question).length === 0
    return h.div.class("grid w-full gap-6 md:grid-cols-2").children(
      QuizQuestionEditor(h, {
        id: "quiz-question-editor",
        question: model.question,
        onChange: (question) => Message.Edited({ question }),
        onNewOptionId: () => `option-${++made}`
      }),
      h.div.class("grid content-start gap-3 rounded-lg border bg-card p-4").children(
        h.p.class("m-0 text-xs font-medium text-muted-foreground").children(ready ? "Ready to publish" : "Not ready to publish"),
        QuizQuestion(h, {
          id: "quiz-question-editor-preview",
          question: model.question,
          selected: model.selected,
          checked: false,
          onSelect: (selected) => Message.Selected({ selected })
        })
      )
    )
  }
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "quiz-question-editor" })
