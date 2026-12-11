import type { Html } from "effect/ui/html"
import { Pdf, PdfBody, PdfNextPage, PdfPageField, PdfPages, PdfPreviousPage, PdfToolbar, PdfViewerRoot } from "#ui/pdf-viewer"
import handbook from "../../assets/ward-handbook.pdf?url&no-inline"
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url"

export const meta = { title: "Only the page tools", about: "Leave out the parts you don't need: here only the page box and its arrows. With no find bar, `find: false` leaves Ctrl+F to the browser." }

export default <Msg>(h: Html.H<Msg>) =>
  Pdf(h, {
    key: "pdf-minimal",
    props: { src: handbook, workerSrc, zoom: "page-fit", label: "Ward handbook, pages only" },
    view: (pdf) =>
      PdfViewerRoot(h, pdf, { class: "h-96 w-full", find: false }).children(
        PdfToolbar(h, pdf).children(PdfPreviousPage(h, pdf), PdfPageField(h, pdf), PdfNextPage(h, pdf)),
        PdfBody(h).children(PdfPages(h, pdf))
      )
  })
