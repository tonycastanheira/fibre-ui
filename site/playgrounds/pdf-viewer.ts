import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Printer, Share2 } from "lucide"
import { Icon } from "#ui/icon"
import {
  Pdf,
  PdfBody,
  PdfDownload,
  PdfFindBar,
  PdfFindToggle,
  PdfNextPage,
  PdfOutline,
  PdfOutlineToggle,
  PdfPageField,
  PdfPages,
  PdfPreviousPage,
  PdfRotate,
  PdfToolbar,
  PdfToolbarButton,
  PdfToolbarEnd,
  PdfToolbarSeparator,
  type PdfViewerLabels,
  PdfViewerRoot,
  type PdfZoom,
  PdfZoomIn,
  PdfZoomOut,
  PdfZoomSelect
} from "#ui/pdf-viewer"
import handbook from "../assets/ward-handbook.pdf?url&no-inline"
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url"
import { playground } from "../playground.ts"

const zooms = { "page-width": "page-width", "page-fit": "page-fit", "50%": 0.5, "100%": 1, "150%": 1.5 } as const satisfies Record<string, PdfZoom>
type ZoomName = keyof typeof zooms
const zoomNames = Object.keys(zooms) as ReadonlyArray<ZoomName>
const languages = ["English", "Português"] as const
const customs = ["None", "Print", "Share"] as const

// The words of the "In another language" example.
const portuguese: Partial<PdfViewerLabels> = {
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

const portugueseCode = `{
      toolbar: "Ferramentas do documento",
      outline: "Índice",
      showOutline: "Índice",
      previousPage: "Página anterior",
      nextPage: "Página seguinte",
      page: "Página",
      of: ({ count }) => \`de \${count}\`,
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
      matches: ({ count, current }) => \`\${current} de \${count}\`,
      noMatches: "Sem resultados",
      loading: () => "A abrir o documento…",
      pageName: ({ count, label, number }) =>
        label === String(number) ? \`Página \${number} de \${count}\` : \`Página \${label} (\${number} de \${count})\`
    }`

// The custom button's name in each language, and what the preview says it did.
const customWords = {
  Print: { English: "Print", Português: "Imprimir", icon: Printer, did: "Sent to the printer" },
  Share: { English: "Share", Português: "Partilhar", icon: Share2, did: "Shared a link" }
} as const

const Message = UiSchema.TaggedEnum({
  Read: { page: Schema.Number, count: Schema.Number },
  Opened: { pages: Schema.Number },
  Failed: {},
  Pressed: {}
})

// The viewer, drawn from its parts as the controls say. The starting zoom,
// page and contents are read once, so changing them restarts it with a new key.
const Preview = Html.component({
  name: "PlaygroundPdfPreview",
  props: Schema.Struct({
    zoom: Schema.Literals(zoomNames),
    page: Schema.Number,
    language: Schema.Literals(languages),
    showOutline: Schema.Boolean,
    zoomTools: Schema.Boolean,
    rotate: Schema.Boolean,
    find: Schema.Boolean,
    download: Schema.Boolean,
    custom: Schema.Literals(customs)
  }),
  model: Schema.Struct({ said: Schema.String, page: Schema.Number, count: Schema.Number }),
  message: Message
}).make({
  init: () => ({ said: "Opening…", page: 1, count: 0 }),
  update: {
    Read: ($, { count, page }) => ({ ...$.model, page, count, said: `On page ${page} of ${count}` }),
    Opened: ($, { pages }) => ({ ...$.model, count: pages, said: `Opened: ${pages} pages` }),
    Failed: ($) => ({ ...$.model, said: "Couldn't open the document" }),
    Pressed: ($) => {
      const custom = $.props.custom === "None" ? undefined : customWords[$.props.custom]
      return custom === undefined ? $.model : { ...$.model, said: `${custom.did}: page ${$.model.page}` }
    }
  },
  view: (h, model) => {
    const props = h.props
    const custom = props.custom === "None" ? undefined : customWords[props.custom]
    return h.div.class("grid w-full gap-2").children(
      Pdf(h, {
        key: "playground-pdf",
        props: {
          src: handbook,
          workerSrc,
          zoom: zooms[props.zoom],
          page: props.page,
          showOutline: props.showOutline,
          ...(props.download ? { downloadName: "ward-handbook.pdf" } : {}),
          // Named apart from the examples' viewers of the same handbook: each landmark on a page needs its own name.
          ...(props.language === "Português" ? { labels: portuguese, label: "Manual da enfermaria" } : { label: "Ward handbook, playground" })
        },
        onEmit: {
          PageChanged: ({ count, page }) => Message.Read({ page, count }),
          Opened: ({ pages }) => Message.Opened({ pages }),
          Failed: () => Message.Failed()
        },
        view: (pdf) =>
          PdfViewerRoot(h, pdf, { class: "h-96 w-full" }).children(
            PdfToolbar(h, pdf).children(
              PdfOutlineToggle(h, pdf),
              PdfPreviousPage(h, pdf),
              PdfPageField(h, pdf),
              PdfNextPage(h, pdf),
              props.zoomTools || props.rotate ? PdfToolbarSeparator(h) : "",
              ...(props.zoomTools ? [PdfZoomOut(h, pdf), PdfZoomSelect(h, pdf), PdfZoomIn(h, pdf)] : []),
              props.rotate ? PdfRotate(h, pdf) : "",
              PdfToolbarEnd(h).children(
                custom === undefined
                  ? ""
                  : PdfToolbarButton(h, { label: custom[props.language] }).on("click", Message.Pressed()).children(Icon(h, { icon: custom.icon })),
                props.find ? PdfFindToggle(h, pdf) : "",
                props.download ? PdfDownload(h, pdf) : ""
              )
            ),
            PdfFindBar(h, pdf),
            PdfBody(h).children(PdfOutline(h, pdf), PdfPages(h, pdf))
          )
      }),
      h.p.attrs({ role: "status", "data-playground-status": "" }).class("m-0 text-[13px] text-muted-foreground").children(model.said)
    )
  }
})

export default playground({
  name: "pdf-viewer",
  controls: [
    { kind: "choice", name: "zoom", label: "Zoom", options: zoomNames, initial: "page-width" },
    { kind: "choice", name: "page", label: "Starting page", options: ["1", "2", "3", "4"], initial: "1" },
    { kind: "choice", name: "language", label: "Language", options: languages, initial: "English" },
    { kind: "toggle", name: "showOutline", label: "Contents open", initial: false },
    { kind: "toggle", name: "zoomTools", label: "Zoom tools", initial: true },
    { kind: "toggle", name: "rotate", label: "Rotate", initial: true },
    { kind: "toggle", name: "find", label: "Find button", initial: true },
    { kind: "toggle", name: "download", label: "Download", initial: true },
    { kind: "choice", name: "custom", label: "Your own button", options: customs, initial: "Print" }
  ],
  render: (h, values) => {
    const zoom = zoomNames.find((each) => each === values.text("zoom")) ?? "page-width"
    const page = Number(values.text("page")) || 1
    const showOutline = values.on("showOutline")
    return Preview(h, {
      // The starting state is read once: a new one starts the viewer over.
      key: `playground-pdf-${zoom}-${page}-${showOutline}`,
      props: {
        zoom,
        page,
        language: languages.find((each) => each === values.text("language")) ?? "English",
        showOutline,
        zoomTools: values.on("zoomTools"),
        rotate: values.on("rotate"),
        find: values.on("find"),
        download: values.on("download"),
        custom: customs.find((each) => each === values.text("custom")) ?? "None"
      }
    })
  },
  code: (values) => {
    const zoomName = zoomNames.find((each) => each === values.text("zoom")) ?? "page-width"
    const zoom = zooms[zoomName]
    const pt = values.text("language") === "Português"
    const customName = customs.find((each) => each === values.text("custom")) ?? "None"
    const custom = customName === "None" ? undefined : customWords[customName]
    const page = Number(values.text("page")) || 1
    // Each prop on its own line, leaving out the ones at their defaults.
    const props = [
      "src: handbook",
      "workerSrc",
      zoomName === "page-width" ? undefined : `zoom: ${typeof zoom === "number" ? String(zoom) : JSON.stringify(zoom)}`,
      page === 1 ? undefined : `page: ${page}`,
      values.on("showOutline") ? "showOutline: true" : undefined,
      values.on("download") ? `downloadName: "ward-handbook.pdf"` : undefined,
      pt ? `label: "Manual da enfermaria"` : `label: "Ward handbook, playground"`,
      pt ? `labels: ${portugueseCode}` : undefined
    ].filter((each) => each !== undefined)
    const zoomTools = values.on("zoomTools")
    const rotate = values.on("rotate")
    const end = [
      custom === undefined
        ? undefined
        : `PdfToolbarButton(h, { label: ${JSON.stringify(custom[pt ? "Português" : "English"])} }).on("click", Msg.${customName === "Print" ? "Printed" : "Shared"}()).children(Icon(h, { icon: ${customName === "Print" ? "Printer" : "Share2"} }))`,
      values.on("find") ? "PdfFindToggle(h, pdf)" : undefined,
      values.on("download") ? "PdfDownload(h, pdf)" : undefined
    ].filter((each) => each !== undefined)
    const tools = [
      "PdfOutlineToggle(h, pdf)",
      "PdfPreviousPage(h, pdf)",
      "PdfPageField(h, pdf)",
      "PdfNextPage(h, pdf)",
      ...(zoomTools || rotate ? ["PdfToolbarSeparator(h)"] : []),
      ...(zoomTools ? ["PdfZoomOut(h, pdf)", "PdfZoomSelect(h, pdf)", "PdfZoomIn(h, pdf)"] : []),
      ...(rotate ? ["PdfRotate(h, pdf)"] : []),
      ...(end.length === 0 ? [] : [`PdfToolbarEnd(h).children(\n          ${end.join(",\n          ")}\n        )`])
    ]
    return `Pdf(h, {
  key: "handbook",
  props: {
    ${props.join(",\n    ")}
  },
  onEmit: {
    PageChanged: ({ page }) => Msg.Read({ page }),
    Opened: () => undefined,
    Failed: () => Msg.Failed()
  },
  view: (pdf) =>
    PdfViewerRoot(h, pdf, { class: "h-96 w-full" }).children(
      PdfToolbar(h, pdf).children(
        ${tools.join(",\n        ")}
      ),
      PdfFindBar(h, pdf),
      PdfBody(h).children(PdfOutline(h, pdf), PdfPages(h, pdf))
    )
})`
  }
})
