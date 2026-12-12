import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Run } from "fibre-ui"
import type { CourseOutlineLabels, LessonState, OutlineSection } from "#ui/course-outline"
import { CoursePlayer, type CoursePlayerLabels } from "#ui/course-player"
import type { TutorPanelLabels } from "#ui/tutor-panel"

export const meta = {
  title: "In Portuguese, narrow",
  about:
    "Every word through `labels`, the player's and the outline's and the tutor's, with `layout: \"narrow\"` so the outline and the tutor are drawers on any screen. The last lesson ends with a quiz: its button says \"Fazer o questionário\"."
}

const labels: CoursePlayerLabels = {
  outline: "Conteúdo do curso",
  tutor: "Perguntar ao tutor",
  exit: "Sair do curso",
  previous: "Anterior",
  next: "Próxima",
  markDone: "Marcar como concluída",
  takeQuiz: "Fazer o questionário",
  done: "Concluída",
  close: "Fechar",
  skip: "Pular para a aula"
}

const outlineLabels: CourseOutlineLabels = {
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

const tutorLabels: Partial<TutorPanelLabels> = {
  close: "Fechar",
  emptyTitle: "Nenhuma pergunta ainda",
  emptyBody: "Respondo com base nos materiais deste curso.",
  placeholder: "Faça uma pergunta…",
  field: "Sua pergunta",
  send: "Enviar",
  stop: "Parar",
  conversation: "Conversa",
  jump: "Ir para a mais recente",
  suggestions: "Perguntas sugeridas",
  resize: "Redimensionar o painel"
}

const lessons: ReadonlyArray<{ readonly id: string; readonly title: string; readonly kind: "lesson" | "video" | "quiz"; readonly minutes: number }> = [
  { id: "escalas", title: "Escalas de gravidade e prioridade", kind: "lesson", minutes: 12 },
  { id: "reavaliacao", title: "Quando reavaliar o paciente", kind: "lesson", minutes: 8 },
  { id: "verificacao", title: "Verifique o que aprendeu", kind: "quiz", minutes: 6 }
]

const Message = UiSchema.TaggedEnum({
  Went: { lesson: Schema.String },
  ToggledSection: { id: Schema.String },
  MarkedDone: {},
  ToggledTutor: {},
  ClosedTutor: {},
  Typed: { value: Schema.String },
  Ignored: {}
})

const Demo = Html.component({
  name: "ExampleCoursePlayerPortuguese",
  model: Schema.Struct({
    lesson: Schema.String,
    open: Schema.Array(Schema.String),
    done: Schema.Array(Schema.String),
    tutorOpen: Schema.Boolean,
    draft: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ lesson: "escalas", open: ["classificacao"], done: [], tutorOpen: false, draft: "" }),
  update: {
    Went: ($, { lesson }) => ({ ...$.model, lesson }),
    ToggledSection: ($, { id }) => ({
      ...$.model,
      open: $.model.open.includes(id) ? $.model.open.filter((each) => each !== id) : [...$.model.open, id]
    }),
    MarkedDone: ($) => ({ ...$.model, done: [...$.model.done, $.model.lesson] }),
    ToggledTutor: ($) => ({ ...$.model, tutorOpen: !$.model.tutorOpen }),
    ClosedTutor: ($) => ({ ...$.model, tutorOpen: false }),
    Typed: ($, { value }) => ({ ...$.model, draft: value }),
    Ignored: ($) => $.model
  },
  view: (h, model) => {
    const index = Math.max(0, lessons.findIndex((lesson) => lesson.id === model.lesson))
    const lesson = lessons[index]!
    const before = lessons[index - 1]
    const after = lessons[index + 1]
    const state = (id: string): LessonState => (model.done.includes(id) ? "done" : id === lesson.id ? "in-progress" : "not-started")
    const sections: ReadonlyArray<OutlineSection> = [
      { id: "classificacao", title: "Classificação de risco", lessons: lessons.map((each) => ({ ...each, state: state(each.id) })) }
    ]
    return h.div.class("h-[36rem] w-full overflow-hidden rounded-lg border").attr("lang", "pt-BR").children(
      CoursePlayer(h, {
        id: "player-portuguese",
        role: "region",
        headingLevel: 4,
        layout: "narrow",
        labels,
        lesson: {
          id: lesson.id,
          title: lesson.title,
          content: h.p.class("m-0 text-[14px] leading-relaxed").children(
            "A classificação de risco ordena o atendimento pela gravidade, não pela ordem de chegada. Esta aula mostra como usar a escala no plantão."
          )
        },
        outline: {
          title: "Classificação de risco no pronto-socorro",
          sections,
          current: lesson.id,
          open: model.open,
          onToggle: (id) => Message.ToggledSection({ id }),
          onSelect: (id) => Message.Went({ lesson: id }),
          locale: "pt-BR",
          labels: outlineLabels
        },
        tutor: {
          id: "tutor-player-portuguese",
          title: "Pergunte sobre esta aula",
          run: Run.initial,
          draft: model.draft,
          suggestions: ["O que muda na reavaliação?"],
          sources: {},
          open: model.tutorOpen,
          width: 320,
          onInput: (value) => Message.Typed({ value }),
          onSend: Message.Ignored(),
          onStop: Message.Ignored(),
          onSuggestion: () => Message.Ignored(),
          onOpenSource: () => Message.Ignored(),
          onClose: () => Message.ClosedTutor(),
          onResize: () => Message.Ignored(),
          locale: "pt-BR",
          labels: tutorLabels
        },
        onToggleTutor: Message.ToggledTutor(),
        ...(before === undefined ? {} : { previous: { title: before.title, onPress: Message.Went({ lesson: before.id }) } }),
        ...(after === undefined ? {} : { next: { title: after.title, onPress: Message.Went({ lesson: after.id }) } }),
        completion: model.done.includes(lesson.id) ? "done" : lesson.kind === "quiz" ? "quiz" : "mark-done",
        onMarkDone: Message.MarkedDone(),
        onTakeQuiz: Message.Ignored(),
        exitHref: "#example-portuguese"
      })
    )
  }
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "course-player-portuguese" })
