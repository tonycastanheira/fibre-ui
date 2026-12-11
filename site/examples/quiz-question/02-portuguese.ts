import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { QuizQuestion, type QuizQuestionData, type QuizQuestionLabels } from "#ui/quiz-question"

export const meta = {
  title: "In Portuguese, with several answers",
  about: "Every word comes from `labels`, and `locale` joins the right answers into a Portuguese list. Several answers are checkboxes, with a hint under the prompt."
}

const labels: Partial<QuizQuestionLabels> = {
  question: ({ count, current }) => `Pergunta ${current} de ${count}`,
  chooseAll: "Escolha todas as que se aplicam",
  true: "Verdadeiro",
  false: "Falso",
  check: "Verificar resposta",
  correct: "Correta",
  incorrect: "Incorreta",
  correctAnswer: "Resposta correta",
  incorrectOne: ({ answer }) => `Incorreta. A resposta correta é ${answer}.`,
  incorrectSeveral: ({ answers }) => `Incorreta. As respostas corretas são ${answers}.`,
  from: ({ page, title }) => (page === undefined ? `Fonte: ${title}` : `Fonte: ${title}, página ${page}`)
}

const question: QuizQuestionData = {
  id: "seguranca",
  kind: "multiple",
  prompt: "Quais itens precisam de dupla verificação antes da administração?",
  options: [
    { id: "controlados", text: "Medicamentos controlados" },
    { id: "soro", text: "Soro fisiológico em bolsa" },
    { id: "sangue", text: "Hemoderivados" }
  ],
  correct: ["controlados", "sangue"],
  explanation: "Os dois exigem a assinatura de um segundo profissional, conforme o protocolo de segurança.",
  citation: { title: "Manual de segurança do paciente", page: 7 }
}

const Message = UiSchema.TaggedEnum({ Selected: { selected: Schema.Array(Schema.String) }, Checked: {} })

const Demo = Html.component({
  name: "ExampleQuizQuestionPortuguese",
  model: Schema.Struct({ selected: Schema.Array(Schema.String), checked: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ selected: [], checked: false }),
  update: {
    Selected: ($, { selected }) => ({ ...$.model, selected }),
    Checked: ($) => ({ ...$.model, checked: true })
  },
  view: (h, model) =>
    QuizQuestion(h, {
      id: "quiz-question-portuguese",
      question,
      number: { current: 3, count: 8 },
      selected: model.selected,
      checked: model.checked,
      onSelect: (selected) => Message.Selected({ selected }),
      onCheck: () => Message.Checked(),
      locale: "pt-BR",
      labels,
      class: "w-full max-w-md"
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "quiz-question-portuguese" })
