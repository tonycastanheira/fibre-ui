import { PdfViewer, pdfViewerLabels } from "../../ui/pdf-viewer.ts"
import type { LabelFixture } from "./fixture.ts"

// Mounts don't run here, so the viewer shows its toolbar and the loading
// message; the pages' names are checked in test/pdf-viewer.test.ts.
export default {
  component: "pdf-viewer",
  english: pdfViewerLabels,
  view: (h, labels) =>
    PdfViewer(h, {
      key: "fixture",
      props: { src: "/alpha.pdf", workerSrc: "/beta.js", downloadName: "alpha.pdf", labels }
    })
} satisfies LabelFixture
