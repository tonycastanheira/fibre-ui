import type { Html } from "effect/ui/html"
import { RichTextEditor } from "#ui/rich-text-editor"

export const meta = { title: "In another language", about: "Every word the editor says comes from `labels`. Here in Portuguese; give only the ones you change." }

export default <Msg>(h: Html.H<Msg>) =>
  RichTextEditor(h, {
    key: "notas",
    props: {
      label: "Notas",
      placeholder: "Escreva uma nota…",
      class: "w-full",
      labels: {
        toolbar: "Formatação",
        tools: {
          bold: "Negrito",
          italic: "Itálico",
          underline: "Sublinhado",
          strike: "Rasurado",
          code: "Código",
          heading2: "Título 2",
          heading3: "Título 3",
          bulletList: "Lista com marcas",
          orderedList: "Lista numerada",
          blockquote: "Citação",
          codeBlock: "Bloco de código",
          link: "Ligação",
          undo: "Anular",
          redo: "Refazer"
        },
        linkField: "Endereço da ligação",
        saveLink: "Guardar ligação",
        removeLink: "Remover ligação",
        cancelLink: "Cancelar",
        invalidLink: "Use um endereço web, de email ou de telefone."
      }
    }
  })
