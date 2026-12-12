import { Effect, Schema } from "effect"
import type { AgUiSchema } from "effect/ai"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Run } from "fibre-ui"
import { buttonVariants } from "#ui/button"
import type { Source } from "#ui/sources"
import { TutorPanel, type TutorPanelLabels, tutorPanelOpenerRef, tutorPanelReturnFocus } from "#ui/tutor-panel"

export const meta = {
  title: "In Portuguese, as a drawer",
  about:
    "Every word through `labels`, with `locale: \"pt-BR\"`, and `layout: \"drawer\"` to show the drawer from the bottom on any screen. Escape, a press outside or a swipe down closes it."
}

const labels: Partial<TutorPanelLabels> = {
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
  resize: "Redimensionar o painel",
  message: { you: "Você disse", assistant: "O tutor disse", copy: "Copiar resposta", copied: "Copiado", copyFailed: "Não foi possível copiar" },
  sources: {
    summary: ({ count }) => (count === 1 ? "1 fonte usada" : `${count} fontes usadas`),
    source: ({ number, site, title }) => `${number}. ${title}, ${site}`,
    newTab: "abre numa nova aba",
    citation: ({ number, title }) => `Fonte ${number}: ${title}`,
    page: ({ page }) => `Página ${page}`,
    open: "Abrir fonte"
  },
  announcement: {
    working: "Respondendo.",
    waiting: "Aguardando você.",
    cancelled: "Parado.",
    failed: (message) => (message === undefined ? "Falhou." : `Falhou: ${message}`)
  }
}

const sources: Readonly<Record<string, Source>> = {
  "1": {
    id: "protocolo",
    title: "Protocolo de prevenção de quedas",
    url: "#protocolo",
    page: 7,
    passage: "Reavalie o risco de queda na admissão, a cada transferência e sempre que o estado do paciente mudar."
  }
}

const reply = "Reavalie o risco na admissão, a cada transferência e quando o estado do paciente mudar [1]."

const script: ReadonlyArray<AgUiSchema.Event> = [
  { type: "RUN_STARTED", threadId: "aula", runId: "r1" },
  { type: "TEXT_MESSAGE_START", messageId: "a1", role: "assistant" },
  ...reply.split(/(?<= )/).map((delta): AgUiSchema.Event => ({ type: "TEXT_MESSAGE_CONTENT", messageId: "a1", delta })),
  { type: "TEXT_MESSAGE_END", messageId: "a1" },
  { type: "RUN_FINISHED", threadId: "aula", runId: "r1" }
]

const Message = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Typed: { value: Schema.String },
  Sent: {},
  Asked: { text: Schema.String },
  Stopped: {},
  Streamed: { epoch: Schema.Number, index: Schema.Number },
  Resized: {}
})

const Next = Command.make("example/TutorNextPt", { args: { epoch: Schema.Number, index: Schema.Number } }, ({ epoch, index }) =>
  Effect.sleep(index === 0 ? "800 millis" : "40 millis").pipe(Effect.as(Message.Streamed({ epoch, index }))))

// Each question gets a new epoch, so Stop drops the events still on their way.
const Model = Schema.Struct({ open: Schema.Boolean, draft: Schema.String, run: Run.Run, epoch: Schema.Number })

// The mock tutor answers one question; ask again after it has, and it says the same.
const ask = (model: typeof Model.Type, question: string) => {
  const text = question.trim()
  if (text === "" || model.run.status === "working") return model
  const run = Run.applyAll([
    { type: "TEXT_MESSAGE_START", messageId: "u1", role: "user" },
    { type: "TEXT_MESSAGE_CONTENT", messageId: "u1", delta: text },
    { type: "TEXT_MESSAGE_END", messageId: "u1" }
  ], Run.initial)
  return { ...model, run, draft: "", epoch: model.epoch + 1 }
}

const Demo = Html.component({ name: "ExampleTutorPanelPortuguese", model: Model, message: Message }).make({
  init: () => ({ open: false, draft: "", run: Run.initial, epoch: 0 }),
  update: {
    Opened: ($) => ({ ...$.model, open: true }),
    Closed: ($) => $.set({ ...$.model, open: false }).run(tutorPanelReturnFocus("tutor-pt")),
    Typed: ($, { value }) => ({ ...$.model, draft: value }),
    Sent: ($) => {
      const next = ask($.model, $.model.draft)
      return next === $.model ? $.model : $.set(next).run(Next.make({ epoch: next.epoch, index: 0 }))
    },
    Asked: ($, { text }) => {
      const next = ask($.model, text)
      return next === $.model ? $.model : $.set(next).run(Next.make({ epoch: next.epoch, index: 0 }))
    },
    Stopped: ($) => ({
      ...$.model,
      epoch: $.model.epoch + 1,
      run: Run.apply($.model.run, { type: "RUN_FINISHED", threadId: "aula", runId: "stop", outcome: { type: "cancelled" } })
    }),
    Streamed: ($, { epoch, index }) => {
      const event = script[index]
      if (epoch !== $.model.epoch || event === undefined) return $.model
      return $.set({ ...$.model, run: Run.apply($.model.run, event) }).run(Next.make({ epoch, index: index + 1 }))
    },
    // A drawer has no bar to resize it.
    Resized: ($) => $.model
  },
  view: (h, model) =>
    h.div.children(
      h.button
        .ref(tutorPanelOpenerRef("tutor-pt"))
        .class(buttonVariants({ variant: "outline" }))
        .attrs({ type: "button" })
        .on("click", Message.Opened())
        .children("Perguntar ao tutor"),
      TutorPanel(h, {
        id: "tutor-pt",
        title: "Pergunte sobre esta aula",
        layout: "drawer",
        role: "region",
        run: model.run,
        draft: model.draft,
        suggestions: ["Quando devo reavaliar o risco de queda?"],
        sources,
        open: model.open,
        width: 360,
        labels,
        locale: "pt-BR",
        onInput: (value) => Message.Typed({ value }),
        onSend: Message.Sent(),
        onStop: Message.Stopped(),
        onSuggestion: (text) => Message.Asked({ text }),
        // A real app closes the drawer and opens the document at its page, such as in `pdf-viewer`.
        onOpenSource: () => Message.Closed(),
        onClose: () => Message.Closed(),
        onResize: () => Message.Resized()
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "tutor-panel-portuguese" })
