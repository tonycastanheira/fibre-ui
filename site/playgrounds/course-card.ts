import { CourseCard, type CourseCardLabels, type CourseCardState } from "#ui/course-card"
import { playground } from "../playground.ts"

const states: ReadonlyArray<CourseCardState> = ["not-started", "in-progress", "done"]
const dues = ["none", "in 3 days", "2 days overdue"] as const
const locales = ["en", "pt-BR"] as const
const day = 86_400_000

// How far along each state is in the demo.
const progressOf: Record<CourseCardState, number> = { "not-started": 0, "in-progress": 0.4, done: 1 }

// The card's words in Portuguese, for the pt-BR locale.
const portuguese: CourseCardLabels = {
  lessons: ({ formatted, plural }) => `${formatted} ${plural === "one" ? "aula" : "aulas"}`,
  summary: ({ duration, lessons }) => (duration === undefined ? lessons : `${lessons} · ${duration}`),
  progress: ({ percent }) => `${percent} concluído`,
  due: ({ when }) => `Prazo ${when}`,
  overdue: ({ distance }) => `${distance} de atraso`,
  start: "Começar",
  continue: "Continuar",
  review: "Revisar"
}

const stateOf = (value: string) => states.find((each) => each === value) ?? "in-progress"
const dueOffset = (value: string) => (value === "in 3 days" ? 3 * day : value === "2 days overdue" ? -2 * day : undefined)

export default playground({
  name: "course-card",
  controls: [
    { kind: "text", name: "title", label: "Title", initial: "Safe handover between shifts" },
    { kind: "choice", name: "state", label: "State", options: states, initial: "in-progress" },
    { kind: "choice", name: "due", label: "Due", options: dues, initial: "in 3 days" },
    { kind: "toggle", name: "minutes", label: "Minutes", initial: true },
    { kind: "choice", name: "locale", label: "Locale", options: locales, initial: "en" }
  ],
  render: (h, values) => {
    const state = stateOf(values.text("state"))
    const offset = dueOffset(values.text("due"))
    // The due date and the card count from the same moment, so "in 3 days" isn't cut to 2.
    const now = Date.now()
    return h.div.class("w-full max-w-xs").attr("lang", values.text("locale")).children(
      CourseCard(h, {
        title: values.text("title"),
        href: "#playground-course",
        lessons: 8,
        ...(values.on("minutes") ? { minutes: 45 } : {}),
        progress: progressOf[state],
        state,
        ...(offset === undefined ? {} : { due: new Date(now + offset), now: new Date(now) }),
        locale: values.text("locale"),
        ...(values.text("locale") === "pt-BR" ? { labels: portuguese } : {})
      })
    )
  },
  code: (values) => {
    const state = stateOf(values.text("state"))
    const offset = dueOffset(values.text("due"))
    const lines = [
      `title: ${JSON.stringify(values.text("title"))}`,
      `href: "/courses/handover"`,
      `lessons: 8`,
      ...(values.on("minutes") ? [`minutes: 45`] : []),
      `progress: ${progressOf[state]}`,
      `state: ${JSON.stringify(state)}`,
      ...(offset === undefined ? [] : [`due: new Date(Date.now() ${offset < 0 ? "-" : "+"} ${Math.abs(offset)})`]),
      ...(values.text("locale") === "en" ? [] : [`locale: ${JSON.stringify(values.text("locale"))}`, `labels: portuguese`])
    ]
    return `CourseCard(h, {\n${lines.map((line) => `  ${line}`).join(",\n")}\n})`
  }
})
