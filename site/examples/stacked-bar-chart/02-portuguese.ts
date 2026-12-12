import type { Html } from "effect/ui/html"
import { StackedBarChart } from "#ui/stacked-bar-chart"

export const meta = {
  title: "In Portuguese, side by side",
  about: "Pass `labels` and `locale` together: the words come from `labels`, the numbers and shares from `Intl` in `pt-BR`. `orientation: \"vertical\"` suits short names."
}

export default <Msg>(h: Html.H<Msg>) =>
  StackedBarChart(h, {
    label: "Conclusão por curso",
    orientation: "vertical",
    locale: "pt-BR",
    categories: [
      { id: "fire", label: "Incêndio" },
      { id: "hands", label: "Higiene" },
      { id: "data", label: "LGPD" },
      { id: "lift", label: "Ergonomia" }
    ],
    series: [
      { id: "not-started", label: "Não iniciado", values: [120, 40, 310, 75] },
      { id: "in-progress", label: "Em andamento", values: [260, 95, 420, 130] },
      { id: "done", label: "Concluído", values: [1180, 1420, 830, 960] }
    ],
    labels: {
      total: "Total",
      showData: "Mostrar dados",
      dataRegion: ({ title }) => `${title}, dados`,
      parts: ({ title }) => `${title}, partes`,
      summary: ({ parts }) => `Cada barra se divide em ${parts}.`,
      segment: ({ category, count, percent, series, value }) =>
        `${category}: ${series}, ${value} ${count === 1 ? "pessoa" : "pessoas"}, ${percent}`,
      cell: ({ percent, value }) => `${value} (${percent})`
    }
  })
