import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Button } from "#ui/button"
import { QuizQuestion, type QuizQuestionData, quizQuestionRefs } from "#ui/quiz-question"

export const meta = {
  title: "A practice question",
  about: "With `onCheck`, a Check button checks the answer. The inputs lock, each choice says whether it was right, and the explanation and its source follow."
}

const question: QuizQuestionData = {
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
}

const Message = UiSchema.TaggedEnum({ Selected: { selected: Schema.Array(Schema.String) }, Checked: {}, Retried: {} })

const Demo = Html.component({
  name: "ExampleQuizQuestionPractice",
  model: Schema.Struct({ selected: Schema.Array(Schema.String), checked: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ selected: [], checked: false }),
  update: {
    Selected: ($, { selected }) => ({ ...$.model, selected }),
    Checked: ($) => ({ ...$.model, checked: true }),
    // Try again goes away, so focus moves to the question to answer it again.
    Retried: ($) =>
      $.set({ selected: [], checked: false })
        .run(HtmlCommand.Focus.make({ ref: quizQuestionRefs("quiz-question-practice").legend }).pipe(Command.asNoop))
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-md gap-3").children(
      QuizQuestion(h, {
        id: "quiz-question-practice",
        question,
        selected: model.selected,
        checked: model.checked,
        onSelect: (selected) => Message.Selected({ selected }),
        onCheck: () => Message.Checked()
      }),
      model.checked
        ? Button(h, { variant: "outline", size: "sm", class: "w-fit", onPress: Message.Retried() }).children("Try again")
        : ""
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "quiz-question-practice" })
