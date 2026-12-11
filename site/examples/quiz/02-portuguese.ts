import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Quiz, type QuizLabels, QuizResult } from "#ui/quiz"
import type { QuizQuestionData } from "#ui/quiz-question"

export const meta = {
  title: "In Portuguese, all on one page",
  about: "With `layout: \"all\"`, Submit lists the questions still unanswered as links. Every word comes from `labels`, and `locale` writes the percentages and picks the plural. Submit waits a moment, as it would for a server, then shows a result that didn't pass."
}

const labels: Partial<QuizLabels> = {
  progress: "Progresso do questionário",
  back: "Voltar",
  next: "Próxima",
  submit: "Enviar",
  submitting: "Enviando",
  retry: "Tentar de novo",
  continue: "Continuar",
  passed: "Aprovado",
  notPassed: "Ainda não aprovado",
  score: ({ percent }) => `Sua nota: ${percent}`,
  passMark: ({ percent }) => `Nota mínima: ${percent}`,
  unanswered: ({ count, plural }) =>
    plural === "one" ? `${count} pergunta ainda sem resposta:` : `${count} perguntas ainda sem resposta:`,
  goToQuestion: ({ position }) => `Pergunta ${position}`,
  review: "Revise suas respostas",
  question: {
    question: ({ count, current }) => `Pergunta ${current} de ${count}`,
    chooseAll: "Escolha todas as que se aplicam",
    true: "Verdadeiro",
    false: "Falso",
    correct: "Correta",
    incorrect: "Incorreta",
    correctAnswer: "Resposta correta",
    incorrectOne: ({ answer }) => `Incorreta. A resposta correta é ${answer}.`,
    incorrectSeveral: ({ answers }) => `Incorreta. As respostas corretas são ${answers}.`,
    from: ({ page, title }) => (page === undefined ? `Fonte: ${title}` : `Fonte: ${title}, página ${page}`)
  }
}

const questions: ReadonlyArray<QuizQuestionData> = [
  {
    id: "maos",
    kind: "single",
    prompt: "Por quanto tempo se deve friccionar as mãos com álcool em gel?",
    options: [{ id: "a", text: "5 segundos" }, { id: "b", text: "20 a 30 segundos" }, { id: "c", text: "2 minutos" }],
    correct: ["b"],
    explanation: "De vinte a trinta segundos cobrem toda a superfície das duas mãos.",
    citation: { title: "Manual de controle de infecção", page: 3 }
  },
  {
    id: "dupla",
    kind: "multiple",
    prompt: "Quais itens precisam de dupla verificação antes da administração?",
    options: [
      { id: "controlados", text: "Medicamentos controlados" },
      { id: "soro", text: "Soro fisiológico em bolsa" },
      { id: "sangue", text: "Hemoderivados" }
    ],
    correct: ["controlados", "sangue"],
    explanation: "Os dois exigem a assinatura de um segundo profissional."
  },
  {
    id: "portas",
    kind: "true-false",
    prompt: "A porta corta-fogo pode ficar aberta num plantão movimentado.",
    options: [{ id: "v", text: "" }, { id: "f", text: "" }],
    correct: ["f"],
    explanation: "A porta corta-fogo deve ficar sempre fechada."
  }
]

const Message = UiSchema.TaggedEnum({
  Answered: { question: Schema.String, selected: Schema.Array(Schema.String) },
  Submitted: {},
  Scored: {},
  Retried: {},
  Ignored: {}
})

// Stands in for the server: a moment's wait, then a fixed result that didn't pass.
const Score = Command.make("example/quiz-score", { args: {} }, () => Effect.sleep("1200 millis").pipe(Effect.as(Message.Scored())))

const Demo = Html.component({
  name: "ExampleQuizPortuguese",
  model: Schema.Struct({
    answers: Schema.Record(Schema.String, Schema.Array(Schema.String)),
    submitting: Schema.Boolean,
    result: Schema.NullOr(QuizResult)
  }),
  message: Message
}).make({
  init: () => ({ answers: {}, submitting: false, result: null }),
  update: {
    Answered: ($, { question, selected }) => ({ ...$.model, answers: { ...$.model.answers, [question]: selected } }),
    Submitted: ($) => $.set({ ...$.model, submitting: true }).run(Score.make({})),
    Scored: ($) => ({ ...$.model, submitting: false, result: { score: 1 / 3, passMark: 0.7, wrong: ["maos", "dupla"] } }),
    Retried: () => ({ answers: {}, submitting: false, result: null }),
    Ignored: ($) => $.model
  },
  view: (h, model) =>
    Quiz(h, {
      id: "quiz-portuguese",
      title: "Questionário de segurança",
      questions,
      layout: "all",
      current: 0,
      answers: model.answers,
      ...(model.result === null ? {} : { result: model.result }),
      submitting: model.submitting,
      onAnswer: ({ questionId, selected }) => Message.Answered({ question: questionId, selected }),
      onGo: () => Message.Ignored(),
      onSubmit: () => Message.Submitted(),
      onRetry: () => Message.Retried(),
      locale: "pt-BR",
      labels,
      class: "w-full max-w-lg"
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "quiz-portuguese" })
