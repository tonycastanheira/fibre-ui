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

// It keeps its own state, so mount it with a \`key\`, in a box with a height.
PdfViewer(h, {
  key: "policy",
  props: {
    src: "/files/visiting-policy.pdf",
    workerSrc,
    label: "Visiting policy",
    downloadName: "visiting-policy.pdf",
    class: "h-[40rem]"
  }
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves through the toolbar, then into the pages, which scroll from the keyboard, then through the links on the pages." },
    { keys: ["ArrowDown", "ArrowUp"], action: "With the pages focused, scrolls them. `PageDown`, `PageUp`, `Home` and `End` scroll by a screen and to either end." },
    { keys: ["Enter"], action: "In the page box, goes to the page typed, by number or by its label such as \"iv\". In the find field, goes to the next match; with `Shift`, the previous one." },
    { keys: ["Escape"], action: "In the page box, puts back the current page. In the find field, closes find." },
    { keys: ["Ctrl+F"], action: "Anywhere in the viewer, opens find and moves focus to it. `Cmd+F` on a Mac. Outside the viewer, the browser's own find still works." },
    { keys: ["Ctrl+=", "Ctrl+-"], action: "Anywhere in the viewer, zooms in and out a step. `Ctrl+0` goes back to 100%. `Cmd` on a Mac." }
  ],
  accessibility: [
    "The viewer is a group named by `label`, or the PDF's own title. The pages are a scrolling region with the same name, which takes focus so the keyboard can scroll it.",
    "Each page is a region named \"Page 3 of 12\". Where the PDF labels its pages differently from their numbers, both are said, such as \"Page iv (4 of 12)\". The page box shows the label, and takes a label or a number.",
    "The text of each page is laid over its picture, transparent, as pdf.js draws it: it can be selected, copied and read by a screen reader in the order the PDF stores it. A scanned PDF with no text layer reads as nothing; it needs OCR first.",
    "Links in the PDF are real links, placed over the words. A link to a website opens in a new tab and is named by its address; a link to another page goes there and is named after that page.",
    "The current page is announced politely as it changes, such as \"Page 2 of 4\", and find says \"3 of 17\" or \"No matches\" without moving focus.",
    "Every toolbar button has a name and its icon is hidden from screen readers. The contents button says whether the contents are shown, and the current section is marked with `aria-current`.",
    "A password-protected PDF asks for its password in a labelled field; a wrong one is announced and the field is marked invalid.",
    "The page picture itself is hidden from screen readers. A PDF's images, charts and diagrams have no text alternative unless the PDF itself is tagged with one, which this viewer doesn't read yet."
  ],
  motion: "Nothing animates. Going to a page or a match scrolls the pages there straight away.",
  responsive: "The toolbar wraps onto two lines in a narrow box. `page-width`, the default zoom, fits the widest page to the box, so on a phone the pages shrink to the screen. Pinch zoom on touch screens isn't handled yet: use the zoom buttons. The contents open beside the pages, 224px wide, so on a phone close them again to read.",
  aiNotes: [
    "It's a component: call it with `key` and `props`. `src` and `workerSrc` are required.",
    "Give it a height, such as `class: \"h-[40rem]\"`: the pages scroll inside it.",
    "`workerSrc` must come from the same `pdfjs-dist` version as the viewer, or pdf.js refuses to open anything. With Vite, import it with `?url`. The registry pins `pdfjs-dist`; don't upgrade it on its own.",
    "`src` is a URL. It must be on the same origin or allow CORS. For a file the person picks, pass `URL.createObjectURL(file)`.",
    "pdf.js loads the first time a viewer opens a document, not with the page, so it adds nothing to a page that has no PDF on it.",
    "Pages are drawn only near the screen and dropped when you scroll away, so long documents stay light. Don't wrap it in something that draws everything up front.",
    "`zoom` is a number (1 is 100%, as big as on paper), `page-width` (the default) or `page-fit`.",
    "To translate it, pass `labels`, with only the words you change. Some are functions, such as `of: (count) => \\`de ${count}\\``."
  ],
  related: ["file-drop", "toolbar", "scroll-area", "tree-view"]
} satisfies Doc
