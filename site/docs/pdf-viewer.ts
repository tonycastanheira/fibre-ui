import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Showing a PDF inside your app, such as a policy, a report or a form someone uploaded, where leaving the page would lose their place.",
    "When people need to find words in it, follow its contents and links, or read it with a screen reader, not only look at it."
  ],
  whenNotToUse: [
    { text: "Content you control: write it as a page instead. HTML reflows, reads better on a phone and is more accessible than any PDF." },
    { text: "A link people will save or print: link to the file, and let the browser's own viewer open it." },
    { text: "A thumbnail of the first page: draw an image on the server instead of loading pdf.js in the page." }
  ],
  usage: `
import { PdfViewer } from "#ui/pdf-viewer"
// pdf.js's worker, from the same pdfjs-dist install. With Vite:
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url"

// Ready-made, with every tool. It keeps its own state, so mount it with a
// \`key\`, in a box with a height.
PdfViewer(h, {
  key: "policy",
  props: {
    src: "/files/visiting-policy.pdf",
    workerSrc,
    label: "Visiting policy",
    downloadName: "visiting-policy.pdf",
    class: "h-[40rem]"
  },
  onEmit: { PageChanged: ({ page }) => Msg.Read({ page }), Opened: () => undefined, Failed: () => Msg.Failed() }
})

// From the parts: leave tools out, move them, or add your own.
import {
  Pdf, PdfBody, PdfFindBar, PdfFindToggle, PdfNextPage, PdfOutline, PdfOutlineToggle,
  PdfPageField, PdfPages, PdfPreviousPage, PdfToolbar, PdfToolbarButton, PdfToolbarEnd, PdfViewerRoot
} from "#ui/pdf-viewer"

Pdf(h, {
  key: "policy",
  props: { src: "/files/visiting-policy.pdf", workerSrc, page: model.page },
  onEmit: { PageChanged: ({ page }) => Msg.Read({ page }), Opened: () => undefined, Failed: () => undefined },
  view: (pdf) =>
    PdfViewerRoot(h, pdf, { class: "h-[40rem]" }).children(
      PdfToolbar(h, pdf).children(
        PdfOutlineToggle(h, pdf),
        PdfPreviousPage(h, pdf),
        PdfPageField(h, pdf),
        PdfNextPage(h, pdf),
        PdfToolbarEnd(h).children(
          PdfToolbarButton(h, { label: "Print" }).on("click", Msg.Printed()).children(Icon(h, { icon: Printer })),
          PdfFindToggle(h, pdf)
        )
      ),
      PdfFindBar(h, pdf),
      PdfBody(h).children(PdfOutline(h, pdf), PdfPages(h, pdf))
    )
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves through the toolbar, then into the pages, which scroll from the keyboard, then through the links on the pages." },
    { keys: ["ArrowDown", "ArrowUp"], action: "With the pages focused, scrolls them. `PageDown`, `PageUp`, `Home` and `End` scroll by a screen and to either end." },
    { keys: ["Enter"], action: "In the page box, goes to the page typed, by number or by its label such as \"iv\". In the find field, goes to the next match; with `Shift`, the previous one." },
    { keys: ["Escape"], action: "In the page box, puts back the current page. In the find field, closes find." },
    { keys: ["Ctrl+F"], action: "Anywhere in the viewer, opens find and moves focus to it. `Cmd+F` on a Mac. Outside the viewer, or in one drawn with `PdfViewerRoot`'s `find: false`, the browser's own find works." },
    { keys: ["Ctrl+=", "Ctrl+-"], action: "Anywhere in the viewer, zooms in and out a step. `Ctrl+0` goes back to 100%. `Cmd` on a Mac." }
  ],
  accessibility: [
    "The viewer is a group named by `label`, or the PDF's own title. The pages are a scrolling region with the same name, which takes focus so the keyboard can scroll it.",
    "Each page is a group named \"Page 3 of 12\", not a landmark, so a long PDF doesn't fill the landmark list. Where the PDF labels its pages differently from their numbers, both are said, such as \"Page iv (4 of 12)\". The page box shows the label, and takes a label or a number.",
    "The text of each page is laid over its picture, transparent, as pdf.js draws it: it can be selected, copied and read by a screen reader in the order the PDF stores it. A scanned PDF with no text layer reads as nothing; it needs OCR first.",
    "Links in the PDF are real links, placed over the words. A link to a website opens in a new tab and is named by its address; a link to another page goes there and is named after that page.",
    "The current page is announced politely as it changes, such as \"Page 2 of 4\", and find says \"3 of 17\" or \"No matches\" without moving focus.",
    "A passage marked by `highlight` is tinted and underlined, so it doesn't rely on colour alone.",
    "A button of your own, from `PdfToolbarButton`, needs its `label` when it shows only an icon. The parts keep their roles and names wherever you put them: the toolbar is still a `toolbar`, find a `search` landmark and the contents a `navigation` landmark.",
    "Every toolbar button has a name and its icon is hidden from screen readers. The contents button says whether the contents are shown, and the current section is marked with `aria-current`.",
    "A password-protected PDF asks for its password in a labelled field; a wrong one is announced and the field is marked invalid.",
    "The page picture itself is hidden from screen readers. A PDF's images, charts and diagrams have no text alternative unless the PDF itself is tagged with one, which this viewer doesn't read yet."
  ],
  motion: "Nothing animates. Going to a page, a match or a highlighted passage scrolls the pages there straight away; a match or passage is scrolled to the middle of the view, so it shows even when zoomed in.",
  responsive: "The toolbar wraps onto two lines in a narrow box. `page-width`, the default zoom, fits the widest page to the box, so on a phone the pages shrink to the screen. Pinch zoom on touch screens isn't handled yet: use the zoom buttons. The contents open beside the pages, 224px wide, so on a phone close them again to read.",
  aiNotes: [
    "`PdfViewer` is the ready-made viewer with every tool: call it with `key` and `props`. `src` and `workerSrc` are required. Reach for `Pdf` and the parts only to leave tools out, move them or add your own; the parts are drawn inside `Pdf`'s `view`, each taking `(h, pdf)`.",
    "From the parts, always draw `PdfViewerRoot` (it opens the document and says the page to screen readers) and `PdfPages`. Put the tools in `PdfToolbar`, and `PdfOutline` beside `PdfPages` in `PdfBody`. Draw `PdfFindBar` whenever find can open, or pass `find: false` to `PdfViewerRoot`.",
    "A tool of your own is `PdfToolbarButton(h, { label })` with your own `.on(\"click\", …)`: its message goes to your component, not the viewer. To act on the current page, keep it from `PageChanged`. `pdf.goTo(button, page)` makes any button go to a page.",
    "Events: `PageChanged` ({ page, label, count }) as the page changes, `Opened` ({ pages, title }) and `Failed` ({ reason }). `PdfViewer` emits the same.",
    "`page` opens the viewer at that page and goes there whenever it changes. Keep it in step with `PageChanged`, or a jump back to the same page number won't count as a change. `showOutline` opens with the contents shown.",
    "Give it a height, such as `class: \"h-[40rem]\"`: the pages scroll inside it.",
    "`workerSrc` must come from the same `pdfjs-dist` version as the viewer, or pdf.js refuses to open anything. With Vite, import it with `?url`. The registry pins `pdfjs-dist`; don't upgrade it on its own.",
    "`src` is a URL. It must be on the same origin or allow CORS. For a file the person picks, pass `URL.createObjectURL(file)`.",
    "pdf.js loads the first time a viewer opens a document, not with the page, so it adds nothing to a page that has no PDF on it.",
    "Pages are drawn only near the screen and dropped when you scroll away, so long documents stay light. Don't wrap it in something that draws everything up front.",
    "`zoom` is a number (1 is 100%, as big as on paper), `page-width` (the default) or `page-fit`.",
    "`highlight` marks text on the current page, or on `page` when you pass both, and scrolls it into view: pass the passage a citation quotes, so opening a source lands on its words. It's found ignoring case and spaces, across lines. Only a change counts, as with `page`; `undefined` clears it.",
    "To translate it, pass `labels`, with only the words you change; `pdfViewerLabels` holds the English ones. Some are functions that take one object, such as `of: ({ count }) => \\`de ${count}\\``; the numbers they get are already written for `locale`, which also formats the zoom's percentages."
  ],
  related: ["file-drop", "toolbar", "scroll-area", "tree-view", "sources"]
} satisfies Doc
