import type { Html } from "effect/ui/html"
import { FileList, type FileListLabels } from "#ui/file-list"

export const meta = {
  title: "In Portuguese",
  about: "Pass `labels` and `locale` together: the words come from `labels`, and sizes and percentages from `Intl` in `pt-BR`, such as `2,4 MB`."
}

const labels: FileListLabels = {
  queued: "Na fila",
  uploading: "Enviando",
  processing: "Processando",
  ready: "Pronto",
  failed: "Falhou",
  kinds: {
    pdf: "PDF",
    docx: "Documento do Word",
    pptx: "Apresentação",
    image: "Imagem",
    video: "Vídeo",
    url: "Página da web",
    other: "Arquivo"
  },
  remove: ({ name }) => `Remover ${name}`,
  retry: ({ name }) => `Tentar de novo: ${name}`,
  uploadingBar: ({ name }) => `${name}, enviando`,
  processingBar: ({ name }) => `${name}, processando`,
  announceReady: ({ name }) => `${name} está pronto`,
  announceFailed: ({ error, name }) => (error === undefined ? `${name} falhou` : `${name} falhou: ${error}`)
}

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("w-full max-w-md").attr("lang", "pt-BR").children(
    FileList(h, {
      key: "example-portuguese",
      label: "Fontes",
      locale: "pt-BR",
      labels,
      items: [
        { id: "manual", name: "Manual de integração.pdf", kind: "pdf", size: 2_400_000, state: "uploading", progress: 0.62 },
        { id: "escala", name: "Escala da enfermaria.docx", kind: "docx", size: 48_500, state: "processing", detail: "Lendo a página 12 de 30" },
        { id: "video", name: "Boas-vindas.mp4", kind: "video", size: 184_300_000, state: "ready" },
        { id: "scan", name: "Termo de consentimento.png", kind: "image", size: 812_000, state: "failed", error: "Não encontramos texto na imagem." }
      ]
    })
  )
