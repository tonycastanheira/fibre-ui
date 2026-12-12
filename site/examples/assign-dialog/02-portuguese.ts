import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { AssignDialog, type AssignDialogLabels } from "#ui/assign-dialog"
import { buttonVariants } from "#ui/button"
import type { MultiSelectOption } from "#ui/multi-select"

export const meta = {
  title: "In Portuguese, with an error",
  about: "Pass `labels` and `locale: \"pt-BR\"`. The summary's plural comes from `Intl.PluralRules` and its date from `Intl.DateTimeFormat`, so the line reads like \"43 pessoas, prazo 20 de janeiro de 2027\". Assign fails here on purpose: the `error` shows in an alert above the buttons."
}

const labels: AssignDialogLabels = {
  selected: "Selecionados",
  remove: ({ label }) => `Remover ${label}`,
  added: ({ label }) => `${label} adicionado`,
  removed: ({ label }) => `${label} removido`,
  more: ({ count }) => `+${count} mais`,
  noResults: "Nenhum resultado",
  searching: "Buscando…",
  placeholder: "Buscar pessoas ou grupos",
  dismiss: "Fechar resultados",
  day: "dd",
  month: "mm",
  year: "aaaa",
  choose: "Escolher o prazo",
  previousMonth: "Mês anterior",
  nextMonth: "Mês seguinte",
  title: ({ course }) => `Atribuir ${course}`,
  description: "Escolha quem deve fazer o curso e até quando.",
  people: "Pessoas e grupos",
  due: "Prazo",
  optional: "Opcional",
  reminders: "Enviar lembretes por e-mail",
  remindersHint: "3 dias antes e no dia do prazo",
  summary: ({ due, people, plural }) => {
    const who = plural === "one" ? `${people} pessoa` : `${people} pessoas`
    return due === undefined ? `${who}, sem prazo` : `${who}, prazo ${due}`
  },
  assign: "Atribuir",
  cancel: "Cancelar",
  close: "Fechar"
}

const directory: ReadonlyArray<MultiSelectOption> = [
  { value: "u-joana", label: "Joana Ribeiro", group: "Pessoas", description: "joana.ribeiro@exemplo.com.br" },
  { value: "u-rafael", label: "Rafael Costa", group: "Pessoas", description: "rafael.costa@exemplo.com.br" },
  { value: "g-uti", label: "UTI adulto", group: "Grupos", description: "42 membros" },
  { value: "g-noturno", label: "Plantão noturno", group: "Grupos", description: "21 membros" }
]

const reach: Readonly<Record<string, number>> = { "g-uti": 42, "g-noturno": 21 }
const peopleIn = (selected: ReadonlyArray<MultiSelectOption>) =>
  selected.reduce((sum, option) => sum + (reach[option.value] ?? 1), 0)

const Option = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  group: Schema.optional(Schema.String),
  description: Schema.optional(Schema.String),
  avatar: Schema.optional(Schema.String)
})

const Message = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Queried: { query: Schema.String },
  Changed: { selected: Schema.Array(Option) },
  Dated: { due: Schema.NullOr(Schema.Date) },
  Reminded: { reminders: Schema.Boolean },
  Assigned: {}
})

// Three weeks from today, so the date is never in the past.
const inThreeWeeks = () => {
  const today = new Date()
  return new Date(today.getFullYear(), today.getMonth(), today.getDate() + 21)
}

const Demo = Html.component({
  name: "ExampleAssignDialogPortuguese",
  model: Schema.Struct({
    open: Schema.Boolean,
    selected: Schema.Array(Option),
    query: Schema.String,
    due: Schema.NullOr(Schema.Date),
    reminders: Schema.Boolean,
    error: Schema.NullOr(Schema.String)
  }),
  message: Message
}).make({
  init: () => ({
    open: false,
    selected: directory.filter((option) => option.value === "u-joana" || option.value === "g-uti"),
    query: "",
    due: inThreeWeeks(),
    reminders: true,
    error: null
  }),
  update: {
    Opened: ($) => ({ ...$.model, open: true, error: null }),
    Closed: ($) => ({ ...$.model, open: false }),
    Queried: ($, { query }) => ({ ...$.model, query }),
    Changed: ($, { selected }) => ({ ...$.model, selected }),
    Dated: ($, { due }) => ({ ...$.model, due }),
    Reminded: ($, { reminders }) => ({ ...$.model, reminders }),
    // As if the server refused: the dialog stays open and says why.
    Assigned: ($) => ({ ...$.model, error: "Não foi possível salvar a atribuição. Tente de novo." })
  },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-2").attr("lang", "pt-BR").children(
      h.button
        .class(buttonVariants({ variant: "outline" }))
        .attrs({ type: "button", "data-opener": "atribuir-curso" })
        .on("click", Message.Opened())
        .children("Atribuir Higiene das mãos"),
      AssignDialog(h, {
        id: "example-assign-dialog-portuguese",
        open: model.open,
        course: { title: "Higiene das mãos" },
        people: {
          selected: model.selected,
          query: model.query,
          results: directory.filter((option) => option.label.toLowerCase().includes(model.query.trim().toLowerCase())),
          onQuery: (query) => Message.Queried({ query }),
          onChange: (selected) => Message.Changed({ selected })
        },
        due: model.due ?? undefined,
        onDue: (due) => Message.Dated({ due: due ?? null }),
        reminders: model.reminders,
        onReminders: (reminders) => Message.Reminded({ reminders }),
        summary: { people: peopleIn(model.selected) },
        error: model.error ?? undefined,
        onSubmit: () => Message.Assigned(),
        onClose: () => Message.Closed(),
        locale: "pt-BR",
        labels
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "assign-dialog-portuguese" })
