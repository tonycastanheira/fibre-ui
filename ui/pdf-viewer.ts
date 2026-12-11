import { Effect, Queue, Schema, Stream } from "effect"
import { Command, Mount, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  FileWarning,
  Lock,
  PanelLeft,
  RotateCw,
  Search,
  X,
  ZoomIn,
  ZoomOut
} from "lucide"
import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist"
import { buttonVariants } from "#ui/button"
import { Icon } from "#ui/icon"
import { inputVariants } from "#ui/input"
import { cn } from "#lib/cn"

// pdf.js is loaded on first use, so it stays out of the page's first bundle
// and never loads where mounts don't run (the server, tests).
const pdfjs = () => import("pdfjs-dist")

// The open documents, by viewer key and load. The document mount puts one
// here when it opens and takes it out when it closes, so a page mount finds
// the document its viewer has open, and never one that has gone.
const documents = new Map<string, PDFDocumentProxy>()

// pdf.js measures in points (1/72 inch); a CSS pixel is 1/96 inch. At 100%, a
// page is as big on screen as on paper.
const cssPerPoint = 96 / 72

/** How big the pages are drawn: a share of their size on paper (1 is 100%), or fitted to the viewer. */
export type PdfZoom = number | "page-width" | "page-fit"

const Zoom = Schema.Union([Schema.Number, Schema.Literals(["page-width", "page-fit"])])
const Rotation = Schema.Literals([0, 90, 180, 270])
type Rotation = typeof Rotation.Type

const PageInfo = Schema.Struct({ width: Schema.Number, height: Schema.Number, label: Schema.String })
const OutlineEntry = Schema.Struct({ title: Schema.String, page: Schema.Number, depth: Schema.Number })
// A link on a page, placed in shares of the page's drawn width and height.
const Link = Schema.Struct({
  left: Schema.Number,
  top: Schema.Number,
  width: Schema.Number,
  height: Schema.Number,
  url: Schema.optionalKey(Schema.String),
  page: Schema.optionalKey(Schema.Number)
})
type Link = typeof Link.Type
const Match = Schema.Struct({ page: Schema.Number, item: Schema.Number })

/** The words the viewer uses. Pass any of them as `labels` to translate it. */
export type PdfViewerLabels = {
  readonly document: string
  readonly toolbar: string
  readonly outline: string
  readonly showOutline: string
  readonly previousPage: string
  readonly nextPage: string
  readonly page: string
  readonly of: (count: number) => string
  readonly zoomOut: string
  readonly zoomIn: string
  readonly zoom: string
  readonly pageWidth: string
  readonly pageFit: string
  readonly rotate: string
  readonly search: string
  readonly searchField: string
  readonly previousMatch: string
  readonly nextMatch: string
  readonly closeSearch: string
  readonly matches: (index: number, count: number) => string
  readonly noMatches: string
  readonly download: string
  readonly loading: (percent: number | undefined) => string
  readonly password: string
  readonly wrongPassword: string
  readonly open: string
  readonly failed: string
  /** A page's name. `label` is the PDF's own label for it, such as "iv", which is often not its number. */
  readonly pageName: (page: { readonly label: string; readonly number: number; readonly count: number }) => string
}

// Labels hold functions, which a Schema can't describe: this checks only that
// it's an object, and types it.
const Labels = Schema.declare((input: unknown): input is Partial<PdfViewerLabels> => typeof input === "object" && input !== null)

const defaultLabels: PdfViewerLabels = {
  document: "Document",
  toolbar: "Document tools",
  outline: "Contents",
  showOutline: "Contents",
  previousPage: "Previous page",
  nextPage: "Next page",
  page: "Page",
  of: (count) => `of ${count}`,
  zoomOut: "Zoom out",
  zoomIn: "Zoom in",
  zoom: "Zoom",
  pageWidth: "Fit width",
  pageFit: "Fit page",
  rotate: "Rotate clockwise",
  search: "Find in document",
  searchField: "Find",
  previousMatch: "Previous match",
  nextMatch: "Next match",
  closeSearch: "Close find",
  matches: (index, count) => `${index} of ${count}`,
  noMatches: "No matches",
  download: "Download",
  loading: (percent) => (percent === undefined ? "Opening the document…" : `Opening the document, ${percent}%`),
  password: "This document needs a password.",
  wrongPassword: "That password is wrong. Try again.",
  open: "Open",
  failed: "The document couldn't be opened.",
  pageName: ({ count, label, number }) =>
    label === String(number) ? `Page ${number} of ${count}` : `Page ${label} (${number} of ${count})`
}

const Message = UiSchema.TaggedEnum({
  Started: { load: Schema.Number, document: Schema.String },
  Progressed: { load: Schema.Number, percent: Schema.Number },
  Opened: {
    load: Schema.Number,
    title: Schema.String,
    pages: Schema.Array(PageInfo),
    outline: Schema.Array(OutlineEntry)
  },
  NeedsPassword: { load: Schema.Number, wrong: Schema.Boolean },
  Failed: { load: Schema.Number, reason: Schema.String },
  TypedPassword: { value: Schema.String },
  SentPassword: {},
  Scrolled: { top: Schema.Number, width: Schema.Number, height: Schema.Number },
  DrewPage: { load: Schema.Number, page: Schema.Number, links: Schema.Array(Link) },
  WentToPage: { page: Schema.Number },
  TypedPage: { value: Schema.String },
  SentPage: {},
  ResetPage: {},
  Zoomed: { zoom: Zoom },
  ZoomedBy: { step: Schema.Number },
  Rotated: {},
  ToggledOutline: {},
  OpenedSearch: {},
  ClosedSearch: {},
  TypedQuery: { value: Schema.String },
  Searched: { load: Schema.Number, query: Schema.String, matches: Schema.Array(Match) },
  SteppedMatch: { step: Schema.Number },
  Pressed: { key: Schema.String }
})

const zoomSteps = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4]

// The document mount. It opens `src` and keeps the document open while the
// viewer is on the page; a new `src` or `password` closes it and opens again.
const OpenDocument = Mount.makeStream(
  "fibre/PdfDocument",
  { args: { id: Schema.String, src: Schema.String, workerSrc: Schema.String, password: Schema.String } },
  (_node: HTMLElement, _initial, changes) => {
    let loads = 0
    return changes.pipe(
      Stream.switchMap(({ id: viewer, password, src, workerSrc }) => {
        const load = ++loads
        const id = `${viewer}#${load}`
        return Stream.callback<typeof Message.Type>((queue) =>
          Effect.gen(function*() {
            const send = (message: typeof Message.Type) => {
              Queue.offerUnsafe(queue, message)
            }
            send(Message.Started({ load, document: id }))
            const lib = yield* Effect.promise(pdfjs)
            if (lib.GlobalWorkerOptions.workerSrc !== workerSrc) lib.GlobalWorkerOptions.workerSrc = workerSrc
            const task = lib.getDocument({ url: src, ...(password === "" ? {} : { password }) })
            yield* Effect.addFinalizer(() => Effect.promise(() => task.destroy()).pipe(Effect.ignore))
            yield* Effect.addFinalizer(() => Effect.sync(() => documents.delete(id)))
            task.onProgress = ({ loaded, total }: { loaded: number; total: number }) => {
              if (total > 0) send(Message.Progressed({ load, percent: Math.min(100, Math.round((loaded / total) * 100)) }))
            }
            // Asked again after a wrong password: the viewer shows its form, and
            // a new password reopens the document.
            task.onPassword = (_update: (password: string) => void, reason: number) =>
              send(Message.NeedsPassword({ load, wrong: reason === lib.PasswordResponses.INCORRECT_PASSWORD }))
            const opened = yield* Effect.tryPromise(() => task.promise).pipe(Effect.result)
            if (opened._tag === "Failure") {
              send(Message.Failed({ load, reason: String(opened.failure.cause) }))
              return
            }
            const doc = opened.success
            documents.set(id, doc)
            const info = yield* Effect.tryPromise(() => describe(doc)).pipe(Effect.result)
            send(
              info._tag === "Success"
                ? Message.Opened({ load, ...info.success })
                : Message.Failed({ load, reason: String(info.failure.cause) })
            )
          })
        )
      })
    )
  }
)

// The title, each page's size on paper and label, and the outline, as data.
const describe = async (doc: PDFDocumentProxy) => {
  const pages = await Promise.all(
    Array.from({ length: doc.numPages }, (_, index) =>
      doc.getPage(index + 1).then((page) => {
        const { height, width } = page.getViewport({ scale: 1 })
        return { width, height }
      }))
  )
  const labels = await doc.getPageLabels().catch(() => null)
  const metadata = await doc.getMetadata().catch(() => undefined)
  const info = metadata?.info as { readonly Title?: unknown } | undefined
  const title = typeof info?.Title === "string" ? info.Title : ""
  const outline = await outlineOf(doc)
  return {
    title,
    pages: pages.map((size, index) => ({ ...size, label: labels?.[index] ?? String(index + 1) })),
    outline
  }
}

type OutlineNode = { readonly title: string; readonly dest: unknown; readonly items: ReadonlyArray<OutlineNode> }

const pageOfDestination = async (doc: PDFDocumentProxy, dest: unknown): Promise<number | undefined> => {
  const explicit = typeof dest === "string" ? await doc.getDestination(dest) : dest
  if (!Array.isArray(explicit) || explicit.length === 0) return undefined
  const [target] = explicit
  if (typeof target === "number") return target + 1
  if (target !== null && typeof target === "object") {
    return doc.getPageIndex(target as Parameters<PDFDocumentProxy["getPageIndex"]>[0]).then((index) => index + 1, () => undefined)
  }
  return undefined
}

const outlineOf = async (doc: PDFDocumentProxy) => {
  const roots = ((await doc.getOutline().catch(() => null)) ?? []) as ReadonlyArray<OutlineNode>
  const flat = (nodes: ReadonlyArray<OutlineNode>, depth: number): ReadonlyArray<{ node: OutlineNode; depth: number }> =>
    nodes.flatMap((node) => [{ node, depth }, ...flat(node.items, depth + 1)])
  const entries = await Promise.all(
    flat(roots, 0).map(async ({ depth, node }) => ({ title: node.title, depth, page: await pageOfDestination(doc, node.dest) }))
  )
  return entries.flatMap((entry) => (entry.page === undefined ? [] : [{ ...entry, page: entry.page }]))
}

const PageArgs = {
  id: Schema.String,
  page: Schema.Number,
  scale: Schema.Number,
  rotation: Rotation
}

// Draws one page on its canvas, at the device's pixel ratio, and reports its
// links. A change of zoom or rotation cancels the drawing under way and draws
// again; the canvas going away cancels it too.
const DrawPage = Mount.makeStream(
  "fibre/PdfPage",
  { args: { ...PageArgs, load: Schema.Number } },
  (canvas: HTMLCanvasElement, _initial, changes) =>
    changes.pipe(
      Stream.switchMap(({ id, load, page: number, rotation, scale }) =>
        Stream.unwrap(Effect.gen(function*() {
          const doc = documents.get(id)
          if (doc === undefined) return Stream.empty
          const page = yield* Effect.promise(() => doc.getPage(number))
          const viewport = page.getViewport({ scale: scale * cssPerPoint, rotation })
          const ratio = globalThis.devicePixelRatio || 1
          canvas.width = Math.floor(viewport.width * ratio)
          canvas.height = Math.floor(viewport.height * ratio)
          const task = page.render({ canvas, viewport, ...(ratio === 1 ? {} : { transform: [ratio, 0, 0, ratio, 0, 0] }) })
          yield* Effect.tryPromise(() => task.promise).pipe(
            Effect.onInterrupt(() => Effect.sync(() => task.cancel())),
            Effect.ignore
          )
          const links = yield* Effect.tryPromise(() => linksOf({ doc, page, rotation })).pipe(Effect.orElseSucceed(() => []))
          return Stream.make(Message.DrewPage({ load, page: number, links }))
        }))
      )
    )
)

const linksOf = async (options: { doc: PDFDocumentProxy; page: PDFPageProxy; rotation: Rotation }) => {
  // At scale 1 with the page's rotation, then as shares of the drawn page, so
  // the links stay in place at any zoom.
  const viewport = options.page.getViewport({ scale: 1, rotation: options.rotation })
  const annotations = (await options.page.getAnnotations({ intent: "display" })) as ReadonlyArray<{
    readonly subtype?: string
    readonly rect?: ReadonlyArray<number>
    readonly url?: string
    readonly dest?: unknown
  }>
  const links = await Promise.all(
    annotations.filter((each) => each.subtype === "Link" && each.rect !== undefined).map(async (each) => {
      const [px1 = 0, py1 = 0, px2 = 0, py2 = 0] = each.rect ?? []
      const [x1, y1] = viewport.convertToViewportPoint(px1, py1) as [number, number]
      const [x2, y2] = viewport.convertToViewportPoint(px2, py2) as [number, number]
      const left = Math.min(x1, x2) / viewport.width
      const top = Math.min(y1, y2) / viewport.height
      const width = Math.abs(x2 - x1) / viewport.width
      const height = Math.abs(y2 - y1) / viewport.height
      const page = each.url === undefined && each.dest !== undefined ? await pageOfDestination(options.doc, each.dest) : undefined
      return { left, top, width, height, ...(each.url === undefined ? {} : { url: each.url }), ...(page === undefined ? {} : { page }) }
    })
  )
  return links.filter((link) => link.url !== undefined || link.page !== undefined)
}

// Lays the page's text over its canvas, invisible but selectable, so text can
// be selected, copied, found and read by a screen reader. Text that matches
// the search is marked.
const LayText = Mount.makeStream(
  "fibre/PdfText",
  { args: { ...PageArgs, query: Schema.String, current: Schema.Number } },
  (layer: HTMLElement, _initial, changes) =>
    changes.pipe(
      Stream.switchMap(({ current, id, page: number, query, rotation, scale }) =>
        Stream.fromEffectDrain(Effect.gen(function*() {
          const doc = documents.get(id)
          if (doc === undefined) return
          const lib = yield* Effect.promise(pdfjs)
          const page = yield* Effect.promise(() => doc.getPage(number))
          const viewport = page.getViewport({ scale: scale * cssPerPoint, rotation })
          const textContentSource = yield* Effect.promise(() => page.getTextContent())
          layer.replaceChildren()
          const text = new lib.TextLayer({ textContentSource, container: layer, viewport })
          yield* Effect.tryPromise(() => text.render()).pipe(
            Effect.onInterrupt(() => Effect.sync(() => text.cancel())),
            Effect.ignore
          )
          const wanted = query.trim().toLocaleLowerCase()
          text.textDivs.forEach((div, index) => {
            const hit = wanted !== "" && (div.textContent ?? "").toLocaleLowerCase().includes(wanted)
            div.toggleAttribute("data-match", hit)
            div.toggleAttribute("data-current", hit && index === current)
          })
        }))
      )
    )
)

// Reports where the scroll box is scrolled to and how big it is, at most
// once a frame: the current page, the pages to draw and the fitted zooms all
// follow from that and the pages' sizes.
const WatchBox = Mount.makeStream(
  "fibre/PdfScroll",
  {},
  (box: HTMLElement) =>
    Stream.callback<typeof Message.Type>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          let frame = 0
          const report = () => {
            frame = 0
            Queue.offerUnsafe(queue, Message.Scrolled({ top: box.scrollTop, width: box.clientWidth, height: box.clientHeight }))
          }
          const soon = () => {
            if (frame === 0) frame = requestAnimationFrame(report)
          }
          const observer = new ResizeObserver(soon)
          observer.observe(box)
          box.addEventListener("scroll", soon, { passive: true })
          report()
          return () => {
            cancelAnimationFrame(frame)
            observer.disconnect()
            box.removeEventListener("scroll", soon)
          }
        }),
        (stop) => Effect.sync(stop)
      )
    )
)

// Finds the query in every page's text, one text run at a time.
const Find = Command.make(
  "fibre/PdfFind",
  { args: { id: Schema.String, load: Schema.Number, query: Schema.String } },
  ({ id, load, query }) =>
    Effect.gen(function*() {
      const doc = documents.get(id)
      const wanted = query.trim().toLocaleLowerCase()
      if (doc === undefined || wanted === "") return Message.Searched({ load, query, matches: [] })
      const pages = yield* Effect.promise(() =>
        Promise.all(Array.from({ length: doc.numPages }, (_, index) => doc.getPage(index + 1).then((page) => page.getTextContent())))
      )
      const matches = pages.flatMap((content, index) =>
        content.items.flatMap((item, at) =>
          "str" in item && item.str.toLocaleLowerCase().includes(wanted) ? [{ page: index + 1, item: at }] : []
        )
      )
      return Message.Searched({ load, query, matches })
    })
)

const PageBox = Html.ref("PdfPage", "div")
const SearchField = Html.ref("PdfSearch", "input")
const PasswordField = Html.ref("PdfPassword", "input")

const Model = Schema.Struct({
  load: Schema.Number,
  document: Schema.String,
  status: Schema.Literals(["loading", "password", "failed", "ready"]),
  percent: Schema.optionalKey(Schema.Number),
  wrongPassword: Schema.Boolean,
  passwordDraft: Schema.String,
  password: Schema.String,
  title: Schema.String,
  pages: Schema.Array(PageInfo),
  outline: Schema.Array(OutlineEntry),
  links: Schema.Record(Schema.String, Schema.Array(Link)),
  width: Schema.Number,
  height: Schema.Number,
  scrollTop: Schema.Number,
  page: Schema.Number,
  // What's typed in the page box, or null when it shows the current page.
  pageDraft: Schema.NullOr(Schema.String),
  zoom: Zoom,
  rotation: Rotation,
  showOutline: Schema.Boolean,
  searching: Schema.Boolean,
  query: Schema.String,
  matches: Schema.Array(Match),
  matchIndex: Schema.Number,
  searchedFor: Schema.String
})
type Model = typeof Model.Type

const turned = (model: Model, page: { width: number; height: number }) =>
  model.rotation % 180 === 0 ? page : { width: page.height, height: page.width }

// The zoom as a number: fitted zooms measure the box against the widest page.
const scaleOf = (model: Model) => {
  if (typeof model.zoom === "number") return model.zoom
  const widest = model.pages.reduce((most, page) => Math.max(most, turned(model, page).width), 0)
  const tallest = model.pages.reduce((most, page) => Math.max(most, turned(model, page).height), 0)
  if (widest === 0 || model.width === 0) return 1
  // The page's margin and border, either side.
  const across = (model.width - 32) / (widest * cssPerPoint)
  const down = (model.height - 32) / (tallest * cssPerPoint)
  return Math.max(0.1, model.zoom === "page-width" ? across : Math.min(across, down))
}

// Where each page starts in the scroll box: the box's padding, then each
// page and the gap after it.
const pad = 16
const tops = (model: Model) => {
  const scale = scaleOf(model) * cssPerPoint
  return model.pages.reduce<ReadonlyArray<number>>(
    (starts, page, index) => [...starts, index === 0 ? pad : starts[index - 1]! + turned(model, model.pages[index - 1]!).height * scale + pad],
    []
  )
}

// The current page is the last one to start above a third of the way down
// the box, or the last page once the box is scrolled to the end.
const pageAt = (model: Model) => {
  const starts = tops(model)
  const last = model.pages.at(-1)
  const end = last === undefined ? 0 : starts.at(-1)! + turned(model, last).height * scaleOf(model) * cssPerPoint + pad
  if (model.pages.length > 0 && model.scrollTop + model.height >= end - 2) return model.pages.length
  const line = model.scrollTop + model.height / 3
  return Math.max(1, starts.findLastIndex((top) => top <= line) + 1)
}

// The pages to draw: those within a screen of the box's view.
const nearby = (model: Model) => {
  const scale = scaleOf(model) * cssPerPoint
  const from = model.scrollTop - model.height
  const to = model.scrollTop + model.height * 2
  return new Set(
    tops(model).flatMap((top, index) =>
      top + turned(model, model.pages[index]!).height * scale >= from && top <= to ? [index + 1] : []
    )
  )
}

const clampPage = (model: Model, page: number) => Math.min(Math.max(1, Math.round(page)), Math.max(1, model.pages.length))

const scrollTo = (page: number) =>
  HtmlCommand.ScrollIntoView.make({ ref: PageBox.at(String(page)), options: { block: "start" } }).pipe(Command.asNoop)

const zoomBy = (model: Model, step: number) => {
  const now = scaleOf(model)
  const next = step > 0 ? zoomSteps.find((each) => each > now + 0.001) : zoomSteps.findLast((each) => each < now - 0.001)
  return next ?? now
}

const empty = (load: number, document: string): Omit<Model, "zoom" | "rotation" | "showOutline" | "width" | "height" | "scrollTop"> => ({
  load,
  document,
  status: "loading",
  wrongPassword: false,
  passwordDraft: "",
  password: "",
  title: "",
  pages: [],
  outline: [],
  links: {},
  page: 1,
  pageDraft: null,
  searching: false,
  query: "",
  matches: [],
  matchIndex: 0,
  searchedFor: ""
})

const ghost = buttonVariants({ variant: "ghost", size: "icon-sm" })

/**
 * A PDF viewer: the pages, drawn by pdf.js as you scroll to them, with a
 * toolbar to move between pages, zoom, rotate, find text and download, and
 * the document's outline beside them. Text on the pages can be selected,
 * copied and read by a screen reader, and links work.
 *
 * pdf.js needs its worker: pass its URL as `workerSrc`. With Vite,
 * `import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url"`. pdf.js
 * itself loads when the viewer first opens a document, not with the page.
 *
 * Mount it with a `key`, in a box with a height:
 * `PdfViewer(h, { key: "report", props: { src: "/report.pdf", workerSrc } })`.
 */
export const PdfViewer = Html.component({
  name: "PdfViewer",
  props: Schema.Struct({
    /** The document's URL. Same origin or CORS. A file the person picks can be shown with `URL.createObjectURL(file)`. */
    src: Schema.String,
    /** The URL of pdf.js's worker, `pdfjs-dist/build/pdf.worker.min.mjs`. It must be the same pdf.js version. */
    workerSrc: Schema.String,
    /** Names the viewer, such as the document's title. The document's own title, or "Document", by default. */
    label: Schema.optionalKey(Schema.String),
    /** The zoom it opens at. `page-width` by default. */
    zoom: Schema.optionalKey(Zoom),
    /** Offers a download of `src`, under this file name. No download by default. */
    downloadName: Schema.optionalKey(Schema.String),
    /** Words, for another language. See `PdfViewerLabels`. */
    labels: Schema.optionalKey(Labels),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Model,
  message: Message
}).make({
  init: ($) => ({ ...empty(0, ""), zoom: $.props.zoom ?? "page-width", rotation: 0 as const, showOutline: false, width: 0, height: 0, scrollTop: 0 }),
  update: {
    Started: ($, { document, load }) => ({ ...$.model, ...empty(load, document), password: $.model.password }),
    Progressed: ($, { load, percent }) => (load === $.model.load ? { ...$.model, percent } : $.model),
    Opened: ($, { load, outline, pages, title }) =>
      load === $.model.load ? { ...$.model, status: "ready" as const, pages, outline, title, passwordDraft: "" } : $.model,
    // Focus goes back to the field after a wrong password, which the person
    // has just sent; never on first asking, which would pull focus on load.
    NeedsPassword: ($, { load, wrong }) =>
      load !== $.model.load
        ? $.model
        : wrong
        ? $.set({ ...$.model, status: "password" as const, wrongPassword: true }).run(
          HtmlCommand.Focus.make({ ref: PasswordField }).pipe(Command.asNoop)
        )
        : { ...$.model, status: "password" as const, wrongPassword: false },
    Failed: ($, { load }) => (load === $.model.load ? { ...$.model, status: "failed" as const } : $.model),
    TypedPassword: ($, { value }) => ({ ...$.model, passwordDraft: value }),
    SentPassword: ($) => ({ ...$.model, password: $.model.passwordDraft }),
    Scrolled: ($, { height, top, width }) => {
      const next = { ...$.model, width, height, scrollTop: top }
      return { ...next, page: pageAt(next) }
    },
    DrewPage: ($, { links, load, page }) =>
      load === $.model.load ? { ...$.model, links: { ...$.model.links, [String(page)]: links } } : $.model,
    WentToPage: ($, { page }) => {
      const target = clampPage($.model, page)
      return $.set({ ...$.model, page: target, pageDraft: null }).run(scrollTo(target))
    },
    TypedPage: ($, { value }) => ({ ...$.model, pageDraft: value }),
    SentPage: ($) => {
      const typed = Number.parseInt($.model.pageDraft ?? "", 10)
      // A typed label, such as "iv", goes to the page with that label.
      const byLabel = $.model.pages.findIndex((page) => page.label === ($.model.pageDraft ?? "").trim())
      const target = clampPage($.model, byLabel >= 0 ? byLabel + 1 : Number.isNaN(typed) ? $.model.page : typed)
      return $.set({ ...$.model, page: target, pageDraft: null }).run(scrollTo(target))
    },
    ResetPage: ($) => ({ ...$.model, pageDraft: null }),
    Zoomed: ($, { zoom }) => ({ ...$.model, zoom }),
    ZoomedBy: ($, { step }) => ({ ...$.model, zoom: zoomBy($.model, step) }),
    Rotated: ($) => ({ ...$.model, rotation: ((($.model.rotation + 90) % 360) as Rotation), links: {} }),
    ToggledOutline: ($) => ({ ...$.model, showOutline: !$.model.showOutline }),
    OpenedSearch: ($) =>
      $.set({ ...$.model, searching: true }).run(
        HtmlCommand.Focus.make({ ref: SearchField }).pipe(Command.asNoop)
      ),
    ClosedSearch: ($) => ({ ...$.model, searching: false, query: "", matches: [], matchIndex: 0, searchedFor: "" }),
    TypedQuery: ($, { value }) =>
      $.set({ ...$.model, query: value }).run(Find.make({ id: $.model.document, load: $.model.load, query: value })),
    Searched: ($, { load, matches, query }) => {
      if (load !== $.model.load || query !== $.model.query) return $.model
      const first = matches[0]
      const next = { ...$.model, matches, matchIndex: 0, searchedFor: query, ...(first === undefined ? {} : { page: first.page }) }
      return first === undefined ? next : $.set(next).run(scrollTo(first.page))
    },
    SteppedMatch: ($, { step }) => {
      const count = $.model.matches.length
      if (count === 0) return $.model
      const matchIndex = ($.model.matchIndex + step + count) % count
      const match = $.model.matches[matchIndex]!
      return $.set({ ...$.model, matchIndex, page: match.page }).run(scrollTo(match.page))
    },
    Pressed: ($, { key }) =>
      key === "f"
        ? $.set({ ...$.model, searching: true }).run(HtmlCommand.Focus.make({ ref: SearchField }).pipe(Command.asNoop))
        : key === "-"
        ? { ...$.model, zoom: zoomBy($.model, -1) }
        : key === "0"
        ? { ...$.model, zoom: 1 }
        : { ...$.model, zoom: zoomBy($.model, 1) }
  },
  view: (h, model) => {
    const labels: PdfViewerLabels = { ...defaultLabels, ...h.props.labels }
    const count = model.pages.length
    const scale = scaleOf(model)
    const name = h.props.label ?? (model.title === "" ? labels.document : model.title)
    const current = model.pages[model.page - 1]
    const pageLabel = current?.label ?? String(model.page)
    const id = model.document
    const match = model.matches[model.matchIndex]
    const ready = model.status === "ready"
    const near = nearby(model)

    const toolbar = h.div
      .attrs({ role: "toolbar", "aria-label": labels.toolbar })
      .class("flex flex-wrap items-center gap-1 border-b bg-card px-2 py-1.5")
      .children(
        model.outline.length === 0 ? "" : h.button
          .class(ghost)
          .attrs({ type: "button", "aria-label": labels.showOutline, "aria-expanded": model.showOutline ? "true" : "false" })
          .on("click", Message.ToggledOutline())
          .children(Icon(h, { icon: PanelLeft })),
        h.button
          .class(ghost)
          .attrs({ type: "button", "aria-label": labels.previousPage, "aria-disabled": model.page <= 1 ? "true" : "false" })
          .on("click", Message.WentToPage({ page: model.page - 1 }))
          .children(Icon(h, { icon: ChevronLeft, class: "rtl:-scale-x-100" })),
        h.label.class("flex items-center gap-1.5 text-xs text-muted-foreground").children(
          h.span.class("sr-only").children(labels.page),
          h.input
            .class(inputVariants({ size: "sm", class: "w-14 text-center tabular-nums" }))
            .attrs({ type: "text", autocomplete: "off", ...(ready ? {} : { disabled: "" }) })
            .value(model.pageDraft ?? pageLabel)
            .on("input", ({ value }) => Message.TypedPage({ value }))
            .on("keydown", ({ key }) => (key === "Enter" ? Message.SentPage() : key === "Escape" ? Message.ResetPage() : undefined))
            .on("blur", () => Message.ResetPage()),
          h.span.class("tabular-nums whitespace-nowrap").children(ready ? labels.of(count) : "")
        ),
        h.button
          .class(ghost)
          .attrs({ type: "button", "aria-label": labels.nextPage, "aria-disabled": model.page >= count ? "true" : "false" })
          .on("click", Message.WentToPage({ page: model.page + 1 }))
          .children(Icon(h, { icon: ChevronRight, class: "rtl:-scale-x-100" })),
        h.span.class("mx-1 h-5 w-px bg-border").attrs({ "aria-hidden": "true" }),
        h.button
          .class(ghost)
          .attrs({ type: "button", "aria-label": labels.zoomOut })
          .on("click", Message.ZoomedBy({ step: -1 }))
          .children(Icon(h, { icon: ZoomOut })),
        h.select
          .class(inputVariants({ size: "sm", class: "w-28 pe-1" }))
          .attrs({ "aria-label": labels.zoom })
          .on("change", ({ value }) => Message.Zoomed({ zoom: value === "page-width" || value === "page-fit" ? value : Number(value) }))
          .children(
            h.option.attrs({ value: "page-width" }).selected(model.zoom === "page-width").children(labels.pageWidth),
            h.option.attrs({ value: "page-fit" }).selected(model.zoom === "page-fit").children(labels.pageFit),
            ...[...new Set([...zoomSteps, ...(typeof model.zoom === "number" ? [model.zoom] : [])])]
              .sort((a, b) => a - b)
              .map((step) =>
                h.option.key(String(step)).attrs({ value: String(step) }).selected(model.zoom === step).children(`${Math.round(step * 100)}%`)
              )
          ),
        h.button
          .class(ghost)
          .attrs({ type: "button", "aria-label": labels.zoomIn })
          .on("click", Message.ZoomedBy({ step: 1 }))
          .children(Icon(h, { icon: ZoomIn })),
        h.button
          .class(ghost)
          .attrs({ type: "button", "aria-label": labels.rotate })
          .on("click", Message.Rotated())
          .children(Icon(h, { icon: RotateCw })),
        h.span.class("ms-auto flex items-center gap-1").children(
          h.button
            .class(ghost)
            .attrs({ type: "button", "aria-label": labels.search, "aria-expanded": model.searching ? "true" : "false" })
            .on("click", model.searching ? Message.ClosedSearch() : Message.OpenedSearch())
            .children(Icon(h, { icon: Search })),
          h.props.downloadName === undefined ? "" : h.a
            .class(ghost)
            .attrs({ href: h.props.src, download: h.props.downloadName, "aria-label": labels.download })
            .children(Icon(h, { icon: Download }))
        )
      )

    const search = !model.searching ? "" : h.div
      .attrs({ role: "search", "aria-label": labels.search })
      .class("flex items-center gap-1 border-b bg-card px-2 py-1.5")
      .children(
        h.input
          .ref(SearchField)
          .class(inputVariants({ size: "sm", class: "max-w-64 flex-1" }))
          .attrs({ type: "search", "aria-label": labels.searchField, autocomplete: "off" })
          .value(model.query)
          .on("input", ({ value }) => Message.TypedQuery({ value }))
          .on(
            "keydown",
            ({ key, shift }) =>
              key === "Enter" ? Message.SteppedMatch({ step: shift ? -1 : 1 }) : key === "Escape" ? Message.ClosedSearch() : undefined
          ),
        h.span
          .class("min-w-20 px-1 text-xs text-muted-foreground tabular-nums")
          .attrs({ role: "status" })
          .children(
            model.searchedFor === ""
              ? ""
              : model.matches.length === 0
              ? labels.noMatches
              : labels.matches(model.matchIndex + 1, model.matches.length)
          ),
        h.button
          .class(ghost)
          .attrs({ type: "button", "aria-label": labels.previousMatch })
          .on("click", Message.SteppedMatch({ step: -1 }))
          .children(Icon(h, { icon: ChevronUp })),
        h.button
          .class(ghost)
          .attrs({ type: "button", "aria-label": labels.nextMatch })
          .on("click", Message.SteppedMatch({ step: 1 }))
          .children(Icon(h, { icon: ChevronDown })),
        h.button
          .class(ghost)
          .attrs({ type: "button", "aria-label": labels.closeSearch })
          .on("click", Message.ClosedSearch())
          .children(Icon(h, { icon: X }))
      )

    const outline = !(model.showOutline && model.outline.length > 0) ? "" : h.nav
      .attrs({ "aria-label": labels.outline })
      .class("w-56 shrink-0 overflow-y-auto border-e bg-card p-2")
      .children(
        h.ul.attrs({ role: "list" }).class("m-0 grid list-none gap-px p-0").children(
          ...model.outline.map((entry, index) =>
            h.li.key(String(index)).children(
              h.button
                .class(cn(
                  "block w-full truncate rounded-md py-1 pe-2 text-start text-[13px] hover:bg-accent",
                  entry.page === model.page ? "font-medium text-foreground" : "text-muted-foreground"
                ))
                .attrs({ type: "button", ...(entry.page === model.page ? { "aria-current": "location" } : {}) })
                .style({ paddingInlineStart: `${0.5 + entry.depth * 0.75}rem` })
                .on("click", Message.WentToPage({ page: entry.page }))
                .children(entry.title)
            )
          )
        )
      )

    const page = (info: { width: number; height: number; label: string }, index: number) => {
      const number = index + 1
      const size = turned(model, info)
      const width = size.width * scale * cssPerPoint
      const height = size.height * scale * cssPerPoint
      const drawn = near.has(number)
      const links = model.links[String(number)] ?? []
      return h.div
        .key(String(number))
        .ref(PageBox.at(String(number)))
        .attrs({ role: "region", "aria-label": labels.pageName({ label: info.label, number, count }), "data-page": String(number) })
        .class("relative mx-auto scroll-mt-4 bg-white shadow-sm ring-1 ring-border")
        .style({ width: `${width}px`, height: `${height}px`, "--total-scale-factor": String(scale * cssPerPoint), "--scale-round-x": "1px", "--scale-round-y": "1px" })
        .children(
          !drawn ? "" : h.canvas
            .class("absolute inset-0 block size-full")
            .attrs({ "aria-hidden": "true" })
            .onMount(DrawPage({ id, load: model.load, page: number, scale, rotation: model.rotation })),
          !drawn ? "" : h.div
            .class(textLayer)
            .onMount(
              LayText({
                id,
                page: number,
                scale,
                rotation: model.rotation,
                query: model.searchedFor,
                current: match !== undefined && match.page === number ? match.item : -1
              })
            ),
          ...links.map((link, at) =>
            h.a
              .key(`link-${at}`)
              .class("absolute z-10 rounded-xs hover:bg-brand/10 focus-visible:outline-2 focus-visible:outline-ring")
              .attrs({
                href: link.url ?? `#page=${link.page}`,
                ...(link.url === undefined ? {} : { target: "_blank", rel: "noopener noreferrer" }),
                "aria-label": link.url ?? labels.pageName({ label: model.pages[(link.page ?? 1) - 1]?.label ?? String(link.page), number: link.page ?? 1, count })
              })
              .style({
                left: `${link.left * 100}%`,
                top: `${link.top * 100}%`,
                width: `${link.width * 100}%`,
                height: `${link.height * 100}%`
              })
              .on(
                "click",
                () => (link.page === undefined ? undefined : Message.WentToPage({ page: link.page })),
                { preventDefault: true }
              )
          )
        )
    }

    const body = model.status === "ready"
      ? h.div.class("grid gap-4 p-4").children(...model.pages.map(page))
      : model.status === "password"
      ? h.form
        .class("mx-auto mt-12 grid max-w-xs gap-3 rounded-lg border bg-card p-4")
        .on("submit", Message.SentPassword(), { preventDefault: true })
        .children(
          h.p.class("m-0 flex items-center gap-2 text-sm font-medium").children(Icon(h, { icon: Lock }), labels.password),
          h.input
            .ref(PasswordField)
            .class(inputVariants())
            .attrs({
              type: "password",
              autocomplete: "off",
              "aria-label": labels.password,
              "aria-invalid": model.wrongPassword ? "true" : "false",
              ...(model.wrongPassword ? { "aria-describedby": h.id("password-error") } : {})
            })
            .value(model.passwordDraft)
            .on("input", ({ value }) => Message.TypedPassword({ value })),
          model.wrongPassword
            ? h.p.attrs({ id: h.id("password-error"), role: "alert" }).class("m-0 text-xs text-destructive").children(labels.wrongPassword)
            : "",
          h.button.class(buttonVariants({ size: "sm" })).attrs({ type: "submit" }).children(labels.open)
        )
      : model.status === "failed"
      ? h.p
        .attrs({ role: "alert" })
        .class("mx-auto mt-12 flex max-w-sm items-center gap-2 text-sm text-destructive")
        .children(Icon(h, { icon: FileWarning }), labels.failed)
      : h.p
        .attrs({ role: "status" })
        .class("mx-auto mt-12 text-sm text-muted-foreground")
        .children(labels.loading(model.percent))

    return h.div
      .attrs({ role: "group", "aria-label": name })
      .class(cn("flex min-h-0 flex-col overflow-hidden rounded-lg border bg-muted", h.props.class))
      .onMount(OpenDocument({ id: h.id("document"), src: h.props.src, workerSrc: h.props.workerSrc, password: model.password }))
      // Ctrl or Cmd with F finds, with + and - zooms, with 0 goes back to 100%,
      // inside the viewer only. Every other key is left to the page.
      .on(
        "keydown",
        ({ ctrl, key, meta }) => ((ctrl || meta) && ["f", "=", "+", "-", "0"].includes(key) ? Message.Pressed({ key }) : undefined),
        { preventDefault: true }
      )
      .children(
        toolbar,
        search,
        h.div.class("flex min-h-0 flex-1").children(
          outline,
          h.div
            .attrs({ role: "region", "aria-label": name, tabindex: "0" })
            .class("min-w-0 flex-1 overflow-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring")
            .onMount(WatchBox())
            .children(body)
        ),
        // Says the page as it changes, without moving focus.
        h.p.class("sr-only").attrs({ role: "status" }).children(ready ? labels.pageName({ label: pageLabel, number: model.page, count }) : "")
      )
  }
})

// pdf.js's text layer: each run of text is a span placed over the canvas,
// transparent until selected, sized by `--total-scale-factor` on the page.
const textLayer = cn(
  "absolute inset-0 overflow-clip leading-none [text-size-adjust:none] [forced-color-adjust:none] origin-top-left",
  "[&_span]:absolute [&_span]:whitespace-pre [&_span]:text-transparent [&_span]:origin-top-left [&_span]:cursor-text",
  "[&_br]:absolute [&_br]:whitespace-pre [&_br]:text-transparent",
  "[&_.markedContent]:contents",
  "[&>span:not(.markedContent)]:[font-size:calc(var(--total-scale-factor)*var(--font-height,0px))]",
  "[&_.markedContent_span:not(.markedContent)]:[font-size:calc(var(--total-scale-factor)*var(--font-height,0px))]",
  "[&_span:not(.markedContent)]:[transform:rotate(var(--rotate,0deg))_scaleX(var(--scale-x,1))]",
  "[&_::selection]:bg-brand/30 [&_[data-match]]:rounded-xs [&_[data-match]]:bg-warning/40 [&_[data-current]]:bg-brand/50"
)

/**
 * The viewer's mounts and messages, for tests. Mounts don't run on
 * `TestHost`, so a test answers them as pdf.js would:
 * `p.mounted(PdfViewerParts.OpenDocument, PdfViewerParts.Message.Opened({ … }))`.
 */
export const PdfViewerParts = { Message, OpenDocument, DrawPage, LayText, WatchBox }
