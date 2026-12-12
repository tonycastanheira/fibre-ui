import type { Html } from "effect/ui/html"
import { Plan } from "#ui/plan"

export const meta = { title: "In another language", about: "`progress` writes the count and `labels` the words a screen reader hears for each state." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.attr("lang", "pt").class("w-full max-w-md").children(
    Plan(h, {
      title: "Plano",
      progress: ({ done, total }) => `${done} de ${total} feitas`,
      labels: { pending: "Por fazer", working: "Em curso", done: "Feita", failed: "Falhou", skipped: "Ignorada" },
      tasks: [
        { id: "a", label: "Ler o pedido", state: "done" },
        { id: "b", label: "Procurar as faturas", state: "working" },
        { id: "c", label: "Enviar o resumo", state: "pending" }
      ]
    })
  )
