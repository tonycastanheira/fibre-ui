import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { MultiSelect, type MultiSelectLabels, type MultiSelectOption } from "#ui/multi-select"

export const meta = {
  title: "In Portuguese",
  about: "Pass `labels` for another language. `remove`, `added`, `removed` and `more` are functions, so a translation can put the words in its own order. Seven are chosen here, so two fold into \"+2 mais\"."
}

const labels: MultiSelectLabels = {
  selected: "Selecionados",
  remove: ({ label }) => `Remover ${label}`,
  added: ({ label }) => `${label} adicionado`,
  removed: ({ label }) => `${label} removido`,
  more: ({ count }) => `+${count} mais`,
  noResults: "Nenhum resultado",
  searching: "Buscando…",
  placeholder: "Buscar pessoas ou grupos",
  dismiss: "Fechar resultados"
}

const everyone: ReadonlyArray<MultiSelectOption> = [
  { value: "u-joana", label: "Joana Ribeiro", group: "Pessoas", description: "joana.ribeiro@exemplo.com.br" },
  { value: "u-rafael", label: "Rafael Costa", group: "Pessoas", description: "rafael.costa@exemplo.com.br" },
  { value: "u-lucia", label: "Lúcia Almeida", group: "Pessoas", description: "lucia.almeida@exemplo.com.br" },
  { value: "u-pedro", label: "Pedro Nunes", group: "Pessoas", description: "pedro.nunes@exemplo.com.br" },
  { value: "u-marta", label: "Marta Lima", group: "Pessoas", description: "marta.lima@exemplo.com.br" },
  { value: "g-uti", label: "UTI adulto", group: "Grupos", description: "36 membros" },
  { value: "g-noturno", label: "Plantão noturno", group: "Grupos", description: "21 membros" },
  { value: "g-novos", label: "Novos colaboradores", group: "Grupos", description: "9 membros" }
]

const Option = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  group: Schema.optional(Schema.String),
  description: Schema.optional(Schema.String),
  avatar: Schema.optional(Schema.String)
})

const Message = UiSchema.TaggedEnum({
  Queried: { query: Schema.String },
  Changed: { selected: Schema.Array(Option) }
})

const Demo = Html.component({
  name: "ExampleMultiSelectPortuguese",
  model: Schema.Struct({ selected: Schema.Array(Option), query: Schema.String }),
  message: Message
}).make({
  init: () => ({ selected: everyone.slice(0, 7), query: "" }),
  update: {
    Queried: ($, { query }) => ({ ...$.model, query }),
    Changed: ($, { selected }) => ({ ...$.model, selected })
  },
  view: (h, model) =>
    h.div.class("w-full max-w-md").attr("lang", "pt-BR").children(
      MultiSelect(h, {
        id: "example-multi-select-portuguese",
        label: "Atribuir a",
        selected: model.selected,
        query: model.query,
        // A small list, so the app filters it here instead of asking a server.
        results: everyone.filter((option) => option.label.toLowerCase().includes(model.query.trim().toLowerCase())),
        onQuery: (query) => Message.Queried({ query }),
        onChange: (selected) => Message.Changed({ selected }),
        labels
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "multi-select-portuguese" })
