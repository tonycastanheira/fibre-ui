import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { type Column, DataTable, type DataTableLabels, TableQuery } from "#ui/data-table"

export const meta = {
  title: "In Portuguese",
  about: "Pass `labels` and `locale` together: the words come from `labels`, and the numbers from `Intl` in `pt-BR`, such as `1–25 de 1.240`."
}

const labels: DataTableLabels = {
  search: ({ label }) => `Buscar em ${label}`,
  searchPlaceholder: "Buscar…",
  clearSearch: "Limpar a busca",
  filterChosen: ({ count, formatted }) => (count === 1 ? `${formatted} escolhido` : `${formatted} escolhidos`),
  clearFilters: "Limpar filtros",
  columns: "Colunas",
  export: "Exportar CSV",
  results: ({ count, formatted }) => (count === 1 ? `${formatted} resultado` : `${formatted} resultados`),
  range: ({ from, to, total }) => `${from}–${to} de ${total}`,
  selected: ({ count, formatted }) => (count === 1 ? `${formatted} selecionado` : `${formatted} selecionados`),
  selectAll: ({ formatted }) => `Selecionar todos os ${formatted}`,
  clearSelection: "Limpar seleção",
  selectPage: "Selecionar todas as linhas desta página",
  selectRow: ({ name }) => `Selecionar ${name}`,
  row: ({ position }) => `Linha ${position}`,
  loading: "Carregando",
  empty: "Nenhum resultado",
  rowsPerPage: "Linhas por página",
  pagination: ({ label }) => `${label}, páginas`,
  previousPage: "Página anterior",
  nextPage: "Próxima página",
  page: ({ page }) => `Página ${page}`,
  confirmBulk: ({ action, count, formatted }) => (count === 1 ? `${action} 1 linha?` : `${action} ${formatted} linhas?`),
  cannotUndo: "Não é possível desfazer.",
  cancel: "Cancelar"
}

type Course = { readonly id: string; readonly title: string; readonly enrolled: number; readonly hours: number }

const topics = ["Higiene das mãos", "Passagem de plantão", "Prevenção de quedas", "Sepse", "Administração de medicamentos", "Cuidados paliativos"]

const courses: ReadonlyArray<Course> = Array.from({ length: 1240 }, (_, index) => ({
  id: `c${index + 1}`,
  title: `${topics[index % topics.length]} ${Math.floor(index / topics.length) + 1}`,
  enrolled: (index * 389) % 12_500,
  hours: ((index * 7) % 40) / 2 + 0.5
}))

const number = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 })

const columns: ReadonlyArray<Column<Course>> = [
  { id: "title", header: "Curso", cell: (course) => course.title, sortable: true },
  { id: "enrolled", header: "Inscritos", cell: (course) => number.format(course.enrolled), sortable: true, align: "end" },
  { id: "hours", header: "Carga horária", cell: (course) => `${number.format(course.hours)} h`, align: "end", hideable: true }
]

const answer = (query: TableQuery) => {
  const matching = courses.filter((course) => course.title.toLowerCase().includes(query.search.trim().toLowerCase()))
  const sort = query.sort
  const sorted = sort === undefined ? matching : [...matching].sort((a, b) => {
    const order = sort.column === "enrolled" ? a.enrolled - b.enrolled : a.title.localeCompare(b.title, "pt-BR")
    return sort.direction === "ascending" ? order : -order
  })
  return { rows: sorted.slice((query.page - 1) * query.pageSize, query.page * query.pageSize), total: matching.length }
}

const Message = UiSchema.TaggedEnum({
  Queried: { query: TableQuery },
  Selected: { ids: Schema.Array(Schema.String), all: Schema.Boolean },
  Hid: { ids: Schema.Array(Schema.String) }
})

const Demo = Html.component({
  name: "ExampleDataTablePortuguese",
  model: Schema.Struct({ query: TableQuery, selected: Schema.Array(Schema.String), all: Schema.Boolean, hidden: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ query: { search: "", filters: {}, page: 1, pageSize: 25 }, selected: [], all: false, hidden: [] }),
  update: {
    Queried: ($, { query }) => ({ ...$.model, query }),
    Selected: ($, { all, ids }) => ({ ...$.model, selected: ids, all }),
    Hid: ($, { ids }) => ({ ...$.model, hidden: ids })
  },
  view: (h, model) => {
    const page = answer(model.query)
    return h.div.class("w-full").attr("lang", "pt-BR").children(
      DataTable(h, {
        id: "example-cursos",
        label: "Cursos",
        columns,
        rows: page.rows,
        rowId: (course) => course.id,
        rowLabel: (course) => course.title,
        total: page.total,
        query: model.query,
        loading: false,
        onQuery: (query) => Message.Queried({ query }),
        selected: model.selected,
        allSelected: model.all,
        onSelect: (ids, all) => Message.Selected({ ids, all }),
        bulkActions: [{ id: "archive", label: "Arquivar", destructive: true }],
        onBulkAction: () => Message.Selected({ ids: [], all: false }),
        hidden: model.hidden,
        onHidden: (ids) => Message.Hid({ ids }),
        locale: "pt-BR",
        labels,
        class: "max-h-96"
      })
    )
  }
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "data-table-portuguese" })
