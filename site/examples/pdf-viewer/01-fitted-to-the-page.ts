import type { Html } from "effect/ui/html"
import { PdfViewer } from "#ui/pdf-viewer"
import handbook from "../../assets/ward-handbook.pdf?url&no-inline"
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url"

export const meta = { title: "Fitted to the page", about: "Opens with a whole page in view, in a shorter box. `label` names the viewer for screen readers." }

export default <Msg>(h: Html.H<Msg>) =>
  PdfViewer(h, {
    key: "pdf-fit",
    props: { src: handbook, workerSrc, zoom: "page-fit", label: "Ward handbook, fitted to the page", class: "h-96 w-full" }
  })
