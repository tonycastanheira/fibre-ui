import type { Html } from "effect/ui/html"
import { CourseCard, type CourseCardLabels } from "#ui/course-card"

export const meta = {
  title: "In Portuguese",
  about: "Pass `labels` and `locale` together. `Intl` writes the numbers, the minutes, the percentage and the due date in `pt-BR`; `lessons` chooses its word by `plural`, from `Intl.PluralRules`."
}

const labels: CourseCardLabels = {
  lessons: ({ formatted, plural }) => `${formatted} ${plural === "one" ? "aula" : "aulas"}`,
  summary: ({ duration, lessons }) => (duration === undefined ? lessons : `${lessons} · ${duration}`),
  progress: ({ percent }) => `${percent} concluído`,
  due: ({ when }) => `Prazo ${when}`,
  overdue: ({ distance }) => `${distance} de atraso`,
  start: "Começar",
  continue: "Continuar",
  review: "Revisar"
}

const day = 86_400_000

export default <Msg>(h: Html.H<Msg>) => {
  const now = Date.now()
  return h.ul.class("m-0 grid w-full list-none gap-4 p-0 sm:grid-cols-2").attrs({ lang: "pt-BR", "aria-label": "Meus cursos" }).children(
    h.li.children(CourseCard(h, {
      title: "Classificação de risco no pronto-socorro",
      href: "#exemplo-curso-risco",
      lessons: 1,
      minutes: 25,
      progress: 0,
      state: "not-started",
      due: new Date(now + 5 * day),
      now: new Date(now),
      locale: "pt-BR",
      labels
    })),
    h.li.children(CourseCard(h, {
      title: "Passagem de plantão segura",
      href: "#exemplo-curso-plantao",
      lessons: 8,
      minutes: 45,
      progress: 0.4,
      state: "in-progress",
      due: new Date(now - 2 * day),
      now: new Date(now),
      locale: "pt-BR",
      labels
    }))
  )
}
