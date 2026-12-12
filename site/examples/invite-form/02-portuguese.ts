import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { InviteForm, type InviteFormLabels, type InviteSubmission } from "#ui/invite-form"
import { multiSelectLabels } from "#ui/multi-select"

export const meta = {
  title: "In Portuguese, from a spreadsheet",
  about: "A CSV saved by a spreadsheet in Portuguese: `;` between cells, headers \"nome\" and \"e-mail\", which the form guesses. Pass `labels` and `locale: \"pt-BR\"`; `summary`, `skipped` and `skippedRow` are functions, so a translation puts the words in its own order."
}

const labels: InviteFormLabels = {
  ways: "Como adicionar pessoas",
  typeTab: "Digitar e-mails",
  csvTab: "Enviar um CSV",
  emails: "E-mails",
  emailsHint: "Separe com vírgulas, espaços ou quebras de linha.",
  found: "E-mails encontrados",
  notEmail: "não é um e-mail",
  role: "Função",
  admin: "Administrador",
  learner: "Aluno",
  groups: "Grupos",
  groupSearch: {
    ...multiSelectLabels,
    selected: "Selecionados",
    remove: ({ label }) => `Remover ${label}`,
    added: ({ label }) => `${label} adicionado`,
    removed: ({ label }) => `${label} removido`,
    more: ({ count }) => `+${count} mais`,
    noResults: "Nenhum resultado",
    searching: "Buscando…",
    placeholder: "Buscar grupos",
    dismiss: "Fechar resultados"
  },
  dropTitle: "Solte um arquivo CSV aqui, ou",
  choose: "escolha um",
  dropHint: "A primeira linha deve nomear as colunas.",
  notCsv: "Esse arquivo não é um CSV.",
  oneFile: "Escolha um arquivo de cada vez.",
  unreadable: "Não foi possível ler esse arquivo.",
  chosenFile: ({ name }) => `Usando ${name}`,
  removeFile: ({ name }) => `Remover ${name}`,
  emailColumn: "Coluna do e-mail",
  nameColumn: "Coluna do nome",
  noNameColumn: "Sem nomes",
  chooseColumn: "Escolha uma coluna",
  column: ({ number }) => `Coluna ${number}`,
  preview: ({ name }) => `Primeiras linhas de ${name}`,
  emptyFile: "O arquivo não tem linhas abaixo do cabeçalho.",
  summary: ({ count, formatted }) => (count === 1 ? "1 pessoa será convidada." : `${formatted} pessoas serão convidadas.`),
  skipped: ({ count, formatted }) => (count === 1 ? "1 linha ignorada:" : `${formatted} linhas ignoradas:`),
  skippedRow: ({ reason, row }) => `Linha ${row}: ${reason}`,
  noEmail: "sem e-mail",
  invalidEmail: "e-mail inválido",
  duplicate: "repetido",
  submit: "Enviar convites",
  dismiss: "Fechar a lista"
}

// As a spreadsheet in Portuguese saves it: semicolons, and a comma inside a quoted cell.
const file = {
  name: "equipe-uti.csv",
  text: [
    "nome;e-mail;setor",
    "Joana Ribeiro;joana.ribeiro@exemplo.com.br;UTI adulto",
    "Rafael Costa;rafael.costa@exemplo.com.br;\"Plantão noturno, UTI\"",
    "Lúcia Almeida;;UTI adulto",
    "Pedro Nunes;pedro.nunes@exemplo;Emergência",
    "Marta Lima;marta.lima@exemplo.com.br;Emergência",
    "Ana Paula Souza;ana.souza@exemplo.com.br;UTI adulto",
    "Joana R.;JOANA.RIBEIRO@exemplo.com.br;UTI adulto"
  ].join("\n")
}

const Message = UiSchema.TaggedEnum({ Invited: { count: Schema.Number } })

const Demo = Html.component({
  name: "ExampleInviteFormPortuguese",
  model: Schema.Struct({ invited: Schema.Number }),
  message: Message
}).make({
  init: () => ({ invited: 0 }),
  update: { Invited: (_, { count }) => ({ invited: count }) },
  view: (h, model) =>
    h.div.class("grid w-full max-w-2xl gap-3").attr("lang", "pt-BR").children(
      InviteForm(h, {
        id: "example-invite-form-portuguese",
        initial: { tab: "csv", file },
        onSubmit: (submission: InviteSubmission) => Message.Invited({ count: submission.emails.length }),
        locale: "pt-BR",
        labels
      }),
      h.p.class("m-0 text-[13px] text-muted-foreground").attr("role", "status").children(
        model.invited === 0 ? "" : model.invited === 1 ? "1 convite enviado." : `${model.invited} convites enviados.`
      )
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "invite-form-portuguese" })
