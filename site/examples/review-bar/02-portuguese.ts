import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ReviewBar, type ReviewBarLabels } from "#ui/review-bar"

export const meta = {
  title: "In Portuguese",
  about:
    "Pass `labels` and `locale` together: the words come from `labels`, and \"há 5 minutos\" and the plural of the problem count from `Intl` in `pt-BR`. The longer words still fit; on a narrow bar the other actions fold into the menu."
}

const labels: ReviewBarLabels = {
  region: "Status do curso",
  states: {
    draft: "Rascunho",
    "in-review": "Em revisão",
    published: "Publicado",
    "published-with-changes": "Alterações não publicadas"
  },
  saving: "Salvando…",
  saved: ({ time }) => `Salvo ${time}`,
  problems: ({ count, plural }) => (plural === "one" ? `${count} problema para corrigir` : `${count} problemas para corrigir`),
  more: "Mais ações"
}

const Message = UiSchema.TaggedEnum({ Acted: { id: Schema.String } })

const Demo = Html.component({
  name: "ExampleReviewBarPortuguese",
  model: Schema.Struct({ savedAt: Schema.Number }),
  message: Message
}).make({
  init: () => ({ savedAt: Date.now() - 5 * 60_000 }),
  // The app would act on the press; here it changes nothing.
  update: { Acted: ($) => $.model },
  view: (h, model) =>
    h.div.class("w-full max-w-2xl overflow-hidden rounded-lg border bg-card").attr("lang", "pt-BR").children(
      h.p.class("m-0 p-4 text-sm text-muted-foreground").children("Higiene das mãos para novos colaboradores"),
      ReviewBar(h, {
        key: "example-portuguese",
        state: "published-with-changes",
        savedAt: new Date(model.savedAt),
        problems: 2,
        actions: [
          { id: "discard", label: "Descartar alterações", variant: "ghost" },
          { id: "review", label: "Pedir revisão" },
          { id: "publish", label: "Publicar alterações", disabled: true, reason: "Corrija os 2 problemas antes de publicar." }
        ],
        onAction: (id) => Message.Acted({ id }),
        locale: "pt-BR",
        labels
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "review-bar-portuguese" })
