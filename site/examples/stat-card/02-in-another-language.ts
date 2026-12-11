import type { Html } from "effect/ui/html"
import { StatCard } from "#ui/stat-card"

export const meta = { title: "In another language", about: "`trendLabels` replaces the \"Up\", \"Down\" and \"No change\" a screen reader hears before the change." }

const trendLabels = { up: "Subiu", down: "Desceu", flat: "Sem alteração" }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid w-full max-w-md gap-3 sm:grid-cols-2").attr("lang", "pt").children(
    StatCard(h, { label: "Admissões", value: "148", change: "+12%", trend: "up", period: "face ao mês passado", trendLabels }),
    StatCard(h, { label: "Tempo de espera", value: "38 min", change: "−6 min", trend: "down", good: "down", period: "face ao mês passado", trendLabels })
  )
