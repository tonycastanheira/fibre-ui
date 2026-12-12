import type { Html } from "effect/ui/html"
import { Attachments } from "#ui/attachments"

export const meta = { title: "In another language", about: "`labels` replaces the words it says and shows, here in Portuguese." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.attr("lang", "pt").children(
    Attachments(h, {
      label: "Anexos",
      labels: { uploading: ({ name }) => `A enviar ${name}`, failed: "Falha no envio" },
      items: [
        { id: "a", name: "relatorio.pdf", size: 512_000, state: "uploading", progress: 0.35 },
        { id: "b", name: "fotografia.png", size: 2_048_000, type: "image/png", state: "failed" }
      ]
    })
  )
