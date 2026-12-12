import type { Html } from "effect/ui/html"
import { PdfViewer } from "#ui/pdf-viewer"
import handbook from "../../assets/ward-handbook.pdf?url&no-inline"
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url"

export const meta = { title: "In another language", about: "Every word the viewer says comes from `labels`. Here in Portuguese; give only the ones you change." }

export default <Msg>(h: Html.H<Msg>) =>
  PdfViewer(h, {
    key: "pdf-pt",
    props: {
      src: handbook,
      workerSrc,
      label: "Manual da enfermaria",
      class: "h-96 w-full",
      labels: {
        toolbar: "Ferramentas do documento",
        outline: "Índice",
        showOutline: "Índice",
        previousPage: "Página anterior",
        nextPage: "Página seguinte",
        page: "Página",
        of: ({ count }) => `de ${count}`,
        zoomOut: "Diminuir",
        zoomIn: "Aumentar",
        zoom: "Zoom",
        pageWidth: "Largura da página",
        pageFit: "Página inteira",
        rotate: "Rodar para a direita",
        search: "Procurar no documento",
        searchField: "Procurar",
        previousMatch: "Resultado anterior",
        nextMatch: "Resultado seguinte",
        closeSearch: "Fechar a pesquisa",
        matches: ({ count, current }) => `${current} de ${count}`,
        noMatches: "Sem resultados",
        loading: () => "A abrir o documento…",
        pageName: ({ count, label, number }) =>
          label === String(number) ? `Página ${number} de ${count}` : `Página ${label} (${number} de ${count})`
      }
    }
  })
