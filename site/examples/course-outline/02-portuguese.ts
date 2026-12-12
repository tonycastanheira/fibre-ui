import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { CourseOutline, type CourseOutlineLabels, type OutlineSection } from "#ui/course-outline"

export const meta = {
  title: "In Portuguese",
  about: "Pass `labels` and `locale` together: the words come from `labels`, and minutes and the percentage from `Intl` in `pt-BR`. With `onSelect`, each lesson is a button."
}

const labels: CourseOutlineLabels = {
  done: ({ count, done }) => `${done} de ${count} ${count === 1 ? "aula concluída" : "aulas concluídas"}`,
  notStarted: "Não iniciada",
  inProgress: "Em andamento",
  doneState: "Concluída",
  locked: "Bloqueada",
  minutes: ({ formatted }) => formatted,
  sectionProgress: ({ count, done }) => `${done}/${count}`,
  kinds: { lesson: "Aula", video: "Vídeo", quiz: "Questionário" },
  section: ({ progress, title }) => `${title}, ${progress}`
}

const sections: ReadonlyArray<OutlineSection> = [
  {
    id: "introducao",
    title: "Introdução à classificação de risco",
    lessons: [
      { id: "boas-vindas", title: "Boas-vindas ao curso", kind: "video", state: "done", minutes: 3.5 },
      { id: "escalas", title: "Escalas de gravidade e prioridade", kind: "lesson", state: "in-progress", minutes: 12 },
      { id: "verificacao", title: "Verifique o que aprendeu", kind: "quiz", state: "not-started", minutes: 6 }
    ]
  },
  {
    id: "pratica",
    title: "Classificação de risco na prática",
    lessons: [
      {
        id: "passagem",
        title: "Passagem de plantão segura",
        kind: "lesson",
        state: "locked",
        minutes: 9,
        lockedReason: "Passe no questionário da seção 1 primeiro"
      }
    ]
  }
]

const Message = UiSchema.TaggedEnum({ Toggled: { id: Schema.String }, Selected: { id: Schema.String } })

const Demo = Html.component({
  name: "ExampleCourseOutlinePortuguese",
  model: Schema.Struct({ open: Schema.Array(Schema.String), current: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: ["introducao", "pratica"], current: "escalas" }),
  update: {
    Toggled: ($, { id }) => ({
      ...$.model,
      open: $.model.open.includes(id) ? $.model.open.filter((each) => each !== id) : [...$.model.open, id]
    }),
    Selected: ($, { id }) => ({ ...$.model, current: id })
  },
  view: (h, model) =>
    h.div.class("w-full max-w-[360px]").attr("lang", "pt-BR").children(
      CourseOutline(h, {
        id: "example-outline-portuguese",
        title: "Classificação de risco no pronto-socorro",
        sections,
        current: model.current,
        open: model.open,
        onToggle: (id) => Message.Toggled({ id }),
        onSelect: (id) => Message.Selected({ id }),
        locale: "pt-BR",
        labels
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "course-outline-portuguese" })
