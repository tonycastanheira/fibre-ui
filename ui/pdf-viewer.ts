import { Effect, Queue, Schema, Stream } from "effect"
import type { Component } from "effect/ui"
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
// Per open document, the last find step whose match was scrolled into view.
// It outlives a page's text layer, so a page drawn again after scrolling
// away doesn't pull the view back to its match.
const revealed = new Map<string, number>()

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
  /** The viewer's name when it has no `label` and the PDF has no title. */
  readonly document: string
  /** Names the toolbar. */
  readonly toolbar: string
  /** Names the contents panel. */
  readonly outline: string
  /** Names the button that shows or hides the contents. */
  readonly showOutline: string
  /** Names the previous page button. */
  readonly previousPage: string
  /** Names the next page button. */
  readonly nextPage: string
  /** Names the page box. */
  readonly page: string
  /** After the page box, such as "of 12". `count` is already written for the `locale`. */
  readonly of: (options: { readonly count: string }) => string
  /** Names the zoom out button. */
  readonly zoomOut: string
  /** Names the zoom in button. */
  readonly zoomIn: string
  /** Names the zoom menu. */
  readonly zoom: string
  /** The zoom menu's choice that fits the page's width. */
  readonly pageWidth: string
  /** The zoom menu's choice that fits the whole page. */
  readonly pageFit: string
  /** Names the rotate button. */
  readonly rotate: string
  /** Names the button that opens find. */
  readonly search: string
  /** Names the find field. */
  readonly searchField: string
  /** Names the previous match button. */
  readonly previousMatch: string
  /** Names the next match button. */
  readonly nextMatch: string
  /** Names the button that closes find. */
  readonly closeSearch: string
  /** Where find is, such as "3 of 17". `current` counts from 1; both are already written for the `locale`. */
  readonly matches: (options: { readonly current: string; readonly count: string }) => string
  /** What find says when nothing matches. */
  readonly noMatches: string
  /** Names the download link. */
  readonly download: string
  /** The loading screen's words. `percent` is already written for the `locale`, such as "45%", and `undefined` until pdf.js knows it. */
  readonly loading: (options: { readonly percent: string | undefined }) => string
  /** Asks for the document's password. */
  readonly password: string
  /** Says the password given was wrong. */
  readonly wrongPassword: string
  /** The password form's button. */
  readonly open: string
  /** Says the document couldn't be opened. */
  readonly failed: string
  /** A page's name. `label` is the PDF's own label for it, such as "iv", which is often not its number. */
  readonly pageName: (page: { readonly label: string; readonly number: number; readonly count: number }) => string
}

// Labels hold functions, which a Schema can't describe: this checks only that
// it's an object, and types it.
const Labels = Schema.declare((input: unknown): input is Partial<PdfViewerLabels> => typeof input === "object" && input !== null)

/** The English defaults. */
export const pdfViewerLabels: PdfViewerLabels = {
  document: "Document",
  toolbar: "Document tools",
  outline: "Contents",
  showOutline: "Contents",
  previousPage: "Previous page",
  nextPage: "Next page",
  page: "Page",
  of: ({ count }) => `of ${count}`,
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
  matches: ({ count, current }) => `${current} of ${count}`,
  noMatches: "No matches",
  download: "Download",
  loading: ({ percent }) => (percent === undefined ? "Opening the document…" : `Opening the document, ${percent}`),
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
  AskedForPage: { page: Schema.Number },
  AskedForHighlight: { text: Schema.String, page: Schema.NullOr(Schema.Number) },
  TypedPage: { value: Schema.String },
  SentPage: {},
  ResetPage: {},
  Zoomed: { zoom: Zoom },
  ZoomedBy: { step: Schema.Number },
  Rotated: {},
  ToggledOutline: {},
  OpenedSearch: {},
  // `refocus` when the control that closed it goes with the bar: Escape in the field, or its close button.
  ClosedSearch: { refocus: Schema.Boolean },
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
            yield* Effect.addFinalizer(() =>
              Effect.sync(() => {
                documents.delete(id)
                revealed.delete(id)
              })
            )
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

// The text runs a passage covers, by their index on the page. A passage
// usually runs over several lines, so it's found in the page's text joined
// up, ignoring spaces and case, and every run it touches is marked.
const passageRuns = (options: { readonly runs: ReadonlyArray<string>; readonly passage: string }): ReadonlyArray<number> => {
  const squeeze = (text: string) => text.replace(/\s+/g, "").toLocaleLowerCase()
  const wanted = squeeze(options.passage)
  if (wanted === "") return []
  const squeezed = options.runs.map(squeeze)
  const at = squeezed.join("").indexOf(wanted)
  if (at < 0) return []
  const starts = squeezed.reduce<ReadonlyArray<number>>(
    (all, run, index) => [...all, index === 0 ? 0 : all[index - 1]! + squeezed[index - 1]!.length],
    []
  )
  return squeezed.flatMap((run, index) =>
    run.length > 0 && starts[index]! < at + wanted.length && starts[index]! + run.length > at ? [index] : []
  )
}

// Lays the page's text over its canvas, invisible but selectable, so text can
// be selected, copied, found and read by a screen reader. Text that matches
// the search is marked, and so is the passage asked for by `highlight`, which
// is scrolled into view the first time it's found. The current match is
// scrolled into view once for each find step, `step`.
const LayText = Mount.makeStream(
  "fibre/PdfText",
  { args: { ...PageArgs, query: Schema.String, current: Schema.Number, step: Schema.Number, highlight: Schema.String } },
  (layer: HTMLElement, _initial, changes) => {
    let shown = ""
    return changes.pipe(
      Stream.switchMap(({ current, highlight, id, page: number, query, rotation, scale, step }) =>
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
          const currentMatch = text.textDivs.find((div, index) => index === current && div.hasAttribute("data-current"))
          if (currentMatch !== undefined && revealed.get(id) !== step) {
            revealed.set(id, step)
            currentMatch.scrollIntoView({ block: "center" })
          }
          const marked = new Set(passageRuns({ runs: text.textDivs.map((div) => div.textContent ?? ""), passage: highlight }))
          text.textDivs.forEach((div, index) => div.toggleAttribute("data-highlight", marked.has(index)))
          const first = text.textDivs.find((_, index) => marked.has(index))
          if (first !== undefined && shown !== highlight) {
            shown = highlight
            first.scrollIntoView({ block: "center" })
          }
          if (first === undefined) shown = ""
        }))
      )
    )
  }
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
const Viewport = Html.ref("PdfViewport", "div")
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
  // Counts the find steps, each a search or a move to another match, so each
  // scrolls its match into view once.
  findStep: Schema.Number,
  searchedFor: Schema.String,
  // The passage the \`highlight\` prop asked for, and the page it's marked on.
  highlight: Schema.NullOr(Schema.Struct({ page: Schema.Number, text: Schema.String }))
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

const empty = (load: number, document: string): Omit<Model, "zoom" | "rotation" | "showOutline" | "width" | "height" | "scrollTop" | "highlight"> => ({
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
  findStep: 0,
  searchedFor: ""
})

const ghost = buttonVariants({ variant: "ghost", size: "icon-sm" })

/**
 * What the viewer tells its parent: `PageChanged` when the current page
 * changes, by scrolling, a tool or the `page` prop; `Opened` once the
 * document is open; `Failed` when it can't be opened.
 */
export const PdfEvents = UiSchema.TaggedEnum({
  /** The current page changed. `page` is its number, from 1; `label` the PDF's own label for it, such as "iv". */
  PageChanged: { page: Schema.Number, label: Schema.String, count: Schema.Number },
  /** The document opened: how many pages it has, and its own title, or `""` when it has none. */
  Opened: { pages: Schema.Number, title: Schema.String },
  /** The document couldn't be opened, such as a missing file or one that isn't a PDF. `reason` is pdf.js's message, for logs. */
  Failed: { reason: Schema.String }
})

/** One of the events the viewer emits. See `PdfEvents`. */
export type PdfEvent = typeof PdfEvents.Type


const statusOf = (model: Model, labels: PdfViewerLabels) =>
  model.status === "ready" ? labels.pageName({ label: model.pages[model.page - 1]?.label ?? String(model.page), number: model.page, count: model.pages.length }) : ""

// Emits `PageChanged` when the step moves the current page of an open document.
const announce = <S extends { readonly emit: (event: PdfEvent) => S }>(step: S, before: Model, after: Model): S =>
  after.status === "ready" && after.page !== before.page
    ? step.emit(PdfEvents.PageChanged({ page: after.page, label: after.pages[after.page - 1]?.label ?? String(after.page), count: after.pages.length }))
    : step

/**
 * A headless PDF viewer: it opens the document with pdf.js and holds where
 * the person is in it, and its `view` draws the viewer from the parts Fibre
 * styles below, so tools can be left out, moved, or added:
 *
 * ```ts
 * Pdf(h, {
 *   key: "policy",
 *   props: { src, workerSrc },
 *   onEmit: { PageChanged: ({ page }) => Msg.Read({ page }), Opened: () => undefined, Failed: () => undefined },
 *   view: (pdf) =>
 *     PdfViewerRoot(h, pdf, { class: "h-[40rem]" }).children(
 *       PdfToolbar(h, pdf).children(PdfPreviousPage(h, pdf), PdfPageField(h, pdf), PdfNextPage(h, pdf),
 *         PdfToolbarButton(h, { label: "Print" }).on("click", Msg.Printed()).children(Icon(h, { icon: Printer }))),
 *       PdfFindBar(h, pdf),
 *       PdfBody(h).children(PdfOutline(h, pdf), PdfPages(h, pdf))
 *     )
 * })
 * ```
 *
 * `PdfViewer` is this, assembled with every tool. Mount it with a `key`.
 * pdf.js needs its worker: see `PdfViewer`.
 */
export const Pdf = Html.component({
  name: "Pdf",
  props: Schema.Struct({
  /** The document's URL. Same origin or CORS. A file the person picks can be shown with `URL.createObjectURL(file)`. */
  src: Schema.String,
  /** The URL of pdf.js's worker, `pdfjs-dist/build/pdf.worker.min.mjs`. It must be the same pdf.js version. */
  workerSrc: Schema.String,
  /** Names the viewer, such as the document's title. The document's own title, or "Document", by default. */
  label: Schema.optionalKey(Schema.String),
  /** The zoom it opens at. `page-width` by default. */
  zoom: Schema.optionalKey(Zoom),
  /** The download's file name. The ready-made `PdfViewer` offers a download only with it; `PdfDownload` uses it, or the browser's own name without it. */
  downloadName: Schema.optionalKey(Schema.String),
  /** Words, for another language. See `PdfViewerLabels`. */
  labels: Schema.optionalKey(Labels),
  /**
   * The page to show, from 1. It opens at this page, and goes to it again
   * whenever it changes. Keep it in step with `PageChanged`, so a jump back
   * to a page the person scrolled away from is a change. Page 1 by default.
   */
  page: Schema.optionalKey(Schema.Number),
  /** Opens with the contents shown beside the pages, when the PDF has any. Hidden by default. */
  showOutline: Schema.optionalKey(Schema.Boolean),
  /**
   * Text to mark on the current page, such as the passage a citation
   * quotes. With \`page\`, it's marked on that page. It's found as find
   * finds, ignoring case, and across lines, and scrolled into view.
   */
  highlight: Schema.optionalKey(Schema.String),
  /** Formats the zoom's percentages and the numbers in the words, as a BCP 47 tag such as "pt-BR". The browser's language when left out. */
  locale: Schema.optionalKey(Schema.String)
}),
  model: Model,
  message: Message,
  events: PdfEvents
}).make({
  init: ($) => ({
    ...empty(0, ""),
    zoom: $.props.zoom ?? "page-width",
    rotation: 0 as const,
    showOutline: $.props.showOutline === true,
    width: 0,
    height: 0,
    scrollTop: 0,
    highlight: null
  }),
  // A new `page` goes there. Only a change counts, so the parent can keep it
  // in step with `PageChanged` without pulling the pages back as they scroll.
  // A new \`highlight\` is marked on \`page\`, or the current page.
  onPropsChange: (props, previous) =>
    props.highlight !== previous.highlight
      ? Message.AskedForHighlight({ text: props.highlight ?? "", page: props.page ?? null })
      : props.page !== undefined && props.page !== previous.page
      ? Message.AskedForPage({ page: props.page })
      : undefined,
  update: {
    Started: ($, { document, load }) => ({ ...$.model, ...empty(load, document), password: $.model.password }),
    Progressed: ($, { load, percent }) => (load === $.model.load ? { ...$.model, percent } : $.model),
    Opened: ($, { load, outline, pages, title }) => {
      if (load !== $.model.load) return $.model
      const loaded = { ...$.model, status: "ready" as const, pages, outline, title, passwordDraft: "" }
      const start = $.props.page === undefined ? 1 : clampPage(loaded, $.props.page)
      const highlight = $.props.highlight === undefined || $.props.highlight.trim() === "" ? null : { page: start, text: $.props.highlight }
      const opened = { ...loaded, highlight }
      const step = $.set({ ...opened, page: start }).emit(PdfEvents.Opened({ pages: pages.length, title }))
      return start === 1 ? step : announce(step.run(scrollTo(start)), opened, { ...opened, page: start })
    },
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
    Failed: ($, { load, reason }) =>
      load === $.model.load ? $.set({ ...$.model, status: "failed" as const }).emit(PdfEvents.Failed({ reason })) : $.model,
    TypedPassword: ($, { value }) => ({ ...$.model, passwordDraft: value }),
    SentPassword: ($) => ({ ...$.model, password: $.model.passwordDraft }),
    Scrolled: ($, { height, top, width }) => {
      const moved = { ...$.model, width, height, scrollTop: top }
      const next = { ...moved, page: pageAt(moved) }
      return announce($.set(next), $.model, next)
    },
    DrewPage: ($, { links, load, page }) =>
      load === $.model.load ? { ...$.model, links: { ...$.model.links, [String(page)]: links } } : $.model,
    WentToPage: ($, { page }) => {
      const target = clampPage($.model, page)
      const next = { ...$.model, page: target, pageDraft: null }
      return announce($.set(next).run(scrollTo(target)), $.model, next)
    },
    // From the `page` prop: the page the viewer is already on stays where
    // it's scrolled to, so a parent echoing `PageChanged` doesn't pull it.
    AskedForPage: ($, { page }) => {
      const target = clampPage($.model, page)
      if ($.model.status !== "ready" || target === $.model.page) return $.model
      const next = { ...$.model, page: target, pageDraft: null }
      return announce($.set(next).run(scrollTo(target)), $.model, next)
    },
    // From the \`highlight\` prop: marks it on the page asked for, or the
    // current one, going there first when that's another page.
    AskedForHighlight: ($, { page, text }) => {
      if ($.model.status !== "ready") return $.model
      const target = page === null ? $.model.page : clampPage($.model, page)
      const next = { ...$.model, page: target, pageDraft: null, highlight: text.trim() === "" ? null : { page: target, text } }
      return target === $.model.page ? next : announce($.set(next).run(scrollTo(target)), $.model, next)
    },
    TypedPage: ($, { value }) => ({ ...$.model, pageDraft: value }),
    SentPage: ($) => {
      const typed = Number.parseInt($.model.pageDraft ?? "", 10)
      // A typed label, such as "iv", goes to the page with that label.
      const byLabel = $.model.pages.findIndex((page) => page.label === ($.model.pageDraft ?? "").trim())
      const target = clampPage($.model, byLabel >= 0 ? byLabel + 1 : Number.isNaN(typed) ? $.model.page : typed)
      const next = { ...$.model, page: target, pageDraft: null }
      return announce($.set(next).run(scrollTo(target)), $.model, next)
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
    // Closing from inside the bar removes the focused control with it, so
    // focus goes to the pages, where the keyboard can go on reading.
    ClosedSearch: ($, { refocus }) => {
      const next = { ...$.model, searching: false, query: "", matches: [], matchIndex: 0, searchedFor: "" }
      return refocus ? $.set(next).run(HtmlCommand.Focus.make({ ref: Viewport }).pipe(Command.asNoop)) : next
    },
    TypedQuery: ($, { value }) =>
      $.set({ ...$.model, query: value }).run(Find.make({ id: $.model.document, load: $.model.load, query: value })),
    Searched: ($, { load, matches, query }) => {
      if (load !== $.model.load || query !== $.model.query) return $.model
      const first = matches[0]
      const next = {
        ...$.model,
        matches,
        matchIndex: 0,
        findStep: $.model.findStep + 1,
        searchedFor: query,
        ...(first === undefined ? {} : { page: first.page })
      }
      return first === undefined ? next : announce($.set(next).run(scrollTo(first.page)), $.model, next)
    },
    SteppedMatch: ($, { step }) => {
      const count = $.model.matches.length
      if (count === 0) return $.model
      const matchIndex = ($.model.matchIndex + step + count) % count
      const match = $.model.matches[matchIndex]!
      const next = { ...$.model, matchIndex, findStep: $.model.findStep + 1, page: match.page }
      return announce($.set(next).run(scrollTo(match.page)), $.model, next)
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
  parts: (p, model) => {
    const labels: PdfViewerLabels = { ...pdfViewerLabels, ...p.props.labels }
    const count = model.pages.length
    const scale = scaleOf(model)
    const name = p.props.label ?? (model.title === "" ? labels.document : model.title)
    const pageLabel = model.pages[model.page - 1]?.label ?? String(model.page)
    const id = model.document
    const match = model.matches[model.matchIndex]
    const ready = model.status === "ready"
    const near = nearby(model)
    const pageName = (number: number) => labels.pageName({ label: model.pages[number - 1]?.label ?? String(number), number, count })
    const passwordErrorId = p.id("password-error")
    const percent = new Intl.NumberFormat(p.props.locale, { style: "percent", maximumFractionDigits: 0 })
    const numbers = new Intl.NumberFormat(p.props.locale)
    const findStatus = model.searchedFor === ""
      ? ""
      : model.matches.length === 0
      ? labels.noMatches
      : labels.matches({ current: numbers.format(model.matchIndex + 1), count: numbers.format(model.matches.length) })
    const zoomChoices = [
      { value: "page-width", label: labels.pageWidth, selected: model.zoom === "page-width" },
      { value: "page-fit", label: labels.pageFit, selected: model.zoom === "page-fit" },
      ...[...new Set([...zoomSteps, ...(typeof model.zoom === "number" ? [model.zoom] : [])])]
        .sort((a, b) => a - b)
        .map((step) => ({ value: String(step), label: percent.format(step), selected: model.zoom === step }))
    ]
    return {
      /** The words in use: the defaults with `labels` over them. */
      labels,
      /** `loading`, `password`, `failed` or `ready`. */
      status: model.status,
      /** The document is open and its pages drawn. */
      ready,
      /** The viewer's name: `label`, the PDF's own title, or "Document". */
      name,
      /** The current page's number, from 1. */
      currentPage: model.page,
      /** The PDF's own label for the current page, such as "iv". */
      pageLabel,
      /** How many pages the document has; 0 until it opens. */
      count,
      /** What follows the page box, such as "of 12", with the count written for the `locale`. */
      ofCount: labels.of({ count: numbers.format(count) }),
      /** The PDF's contents, flattened: each entry's title, page and depth. Empty when it has none. */
      outline: model.outline,
      /** The contents are shown. */
      showOutline: model.showOutline && model.outline.length > 0,
      /** Find is open. */
      searching: model.searching,
      /** The choices of the zoom menu, in order, one marked `selected`. */
      zoomChoices,
      /** What find says: "3 of 17", "No matches", or nothing before a search. */
      findStatus,
      /** What the loading screen says, with the percentage once pdf.js knows it. */
      loadingText: labels.loading({ percent: model.percent === undefined ? undefined : percent.format(model.percent / 100) }),
      /** The last password was wrong. */
      wrongPassword: model.wrongPassword,
      /** The id `passwordError` needs, which the password field names with `aria-describedby`. */
      passwordErrorId,
      /** Every page: its number, its label, whether it's near enough the screen to draw, and its links once drawn. */
      pages: model.pages.map((info, index) => ({
        number: index + 1,
        label: info.label,
        drawn: near.has(index + 1),
        links: model.links[String(index + 1)] ?? []
      })),
      /**
       * The whole viewer: a group named by `name`. It opens the document, and
       * takes the zoom shortcuts and, unless `find` is `false`, Ctrl+F.
       */
      root: p.part("div", (b, find: boolean = true) =>
        b
          .attrs({ role: "group", "aria-label": name })
          .onMount(OpenDocument({ id: p.id("document"), src: p.props.src, workerSrc: p.props.workerSrc, password: model.password }))
          // Ctrl or Cmd with F finds, with + and - zooms, with 0 goes back to
          // 100%, inside the viewer only. Every other key is left to the page.
          .on(
            "keydown",
            ({ ctrl, key, meta }) =>
              (ctrl || meta) && (find ? ["f", "=", "+", "-", "0"] : ["=", "+", "-", "0"]).includes(key) ? Message.Pressed({ key }) : undefined,
            { preventDefault: true }
          )),
      /** A polite live region that says the current page as it changes, without moving focus. */
      pageStatus: p.part("p", (b) => b.attrs({ role: "status" }).children(statusOf(model, labels))),
      /** The toolbar, named by `labels.toolbar`. */
      toolbar: p.part("div", (b) => b.attrs({ role: "toolbar", "aria-label": labels.toolbar })),
      /** Shows and hides the contents. Draw it only when `outline` has entries. */
      outlineToggle: p.part("button", (b) =>
        b
          .attrs({ type: "button", "aria-label": labels.showOutline, "aria-expanded": model.showOutline ? "true" : "false" })
          .on("click", Message.ToggledOutline())),
      /** Goes to the page before. */
      previousPage: p.part("button", (b) =>
        b
          .attrs({ type: "button", "aria-label": labels.previousPage, "aria-disabled": model.page <= 1 ? "true" : "false" })
          .on("click", Message.WentToPage({ page: model.page - 1 }))),
      /** Goes to the page after. */
      nextPage: p.part("button", (b) =>
        b
          .attrs({ type: "button", "aria-label": labels.nextPage, "aria-disabled": model.page >= count ? "true" : "false" })
          .on("click", Message.WentToPage({ page: model.page + 1 }))),
      /** Goes to a page by number, from 1. For a tool of your own, such as "First page". */
      goTo: p.part("button", (b, page: number) => b.attrs({ type: "button" }).on("click", Message.WentToPage({ page }))),
      /** The page box: shows the current page's label; Enter goes to a typed label or number, Escape puts it back. */
      pageInput: p.part("input", (b) =>
        b
          .attrs({ type: "text", autocomplete: "off", disabled: ready ? undefined : "" })
          .value(model.pageDraft ?? pageLabel)
          .on("input", ({ value }) => Message.TypedPage({ value }))
          .on("keydown", ({ key }) => (key === "Enter" ? Message.SentPage() : key === "Escape" ? Message.ResetPage() : undefined))
          .on("blur", () => Message.ResetPage())),
      /** Zooms out a step. */
      zoomOut: p.part("button", (b) => b.attrs({ type: "button", "aria-label": labels.zoomOut }).on("click", Message.ZoomedBy({ step: -1 }))),
      /** Zooms in a step. */
      zoomIn: p.part("button", (b) => b.attrs({ type: "button", "aria-label": labels.zoomIn }).on("click", Message.ZoomedBy({ step: 1 }))),
      /** The zoom menu. Give it one `<option>` for each of `zoomChoices`. */
      zoomSelect: p.part("select", (b) =>
        b
          .attrs({ "aria-label": labels.zoom })
          .on("change", ({ value }) => Message.Zoomed({ zoom: value === "page-width" || value === "page-fit" ? value : Number(value) }))),
      /** Turns the pages a quarter clockwise. */
      rotate: p.part("button", (b) => b.attrs({ type: "button", "aria-label": labels.rotate }).on("click", Message.Rotated())),
      /** Opens and closes find. */
      findToggle: p.part("button", (b) =>
        b
          .attrs({ type: "button", "aria-label": labels.search, "aria-expanded": model.searching ? "true" : "false" })
          .on("click", model.searching ? Message.ClosedSearch({ refocus: false }) : Message.OpenedSearch())),
      /** Downloads `src`, under `downloadName` when there is one. */
      download: p.part("a", (b) => b.attrs({ href: p.props.src, download: p.props.downloadName ?? "", "aria-label": labels.download })),
      /** Find's bar, a `search` landmark. Draw it only while `searching`. */
      find: p.part("div", (b) => b.attrs({ role: "search", "aria-label": labels.search })),
      /** Find's field: typing finds, Enter goes to the next match (with Shift, the one before), Escape closes find. */
      findInput: p.part("input", (b) =>
        b
          .ref(SearchField)
          .attrs({ type: "search", "aria-label": labels.searchField, autocomplete: "off" })
          .value(model.query)
          .on("input", ({ value }) => Message.TypedQuery({ value }))
          .on(
            "keydown",
            ({ key, shift }) =>
              key === "Enter" ? Message.SteppedMatch({ step: shift ? -1 : 1 }) : key === "Escape" ? Message.ClosedSearch({ refocus: true }) : undefined
          )),
      /** Says `findStatus`, politely. */
      findCount: p.part("span", (b) => b.attrs({ role: "status" }).children(findStatus)),
      /** Goes to the match before. */
      previousMatch: p.part("button", (b) => b.attrs({ type: "button", "aria-label": labels.previousMatch }).on("click", Message.SteppedMatch({ step: -1 }))),
      /** Goes to the next match. */
      nextMatch: p.part("button", (b) => b.attrs({ type: "button", "aria-label": labels.nextMatch }).on("click", Message.SteppedMatch({ step: 1 }))),
      /** Closes find. */
      closeFind: p.part("button", (b) => b.attrs({ type: "button", "aria-label": labels.closeSearch }).on("click", Message.ClosedSearch({ refocus: true }))),
      /** The contents panel, a `navigation` landmark named by `labels.outline`. Draw it only while `showOutline`. */
      outlineNav: p.part("nav", (b) => b.attrs({ "aria-label": labels.outline })),
      /** One entry of the contents, given its index in `outline`: goes to its page, and is `aria-current` while that page is. */
      outlineItem: p.part("button", (b, index: number) => {
        const entry = model.outline[index]
        if (entry === undefined) throw new Error(`Pdf: no outline entry ${index}`)
        return b
          .attrs({ type: "button", "aria-current": entry.page === model.page ? "location" : undefined })
          .on("click", Message.WentToPage({ page: entry.page }))
      }),
      /** The box the pages scroll in: a region named by `name`, which takes focus so the keyboard can scroll it. */
      viewport: p.part("div", (b) => b.ref(Viewport).attrs({ role: "region", "aria-label": name, tabindex: "0" }).onMount(WatchBox())),
      /**
       * One page, given its number: a group named after it, sized to the zoom
       * and rotation. A group, not a region: regions are landmarks, and a long
       * PDF, or two viewers of the same one, would fill the landmark list.
       */
      page: p.part("div", (b, number: number) => {
        const info = model.pages[number - 1]
        if (info === undefined) throw new Error(`Pdf: no page ${number}`)
        const size = turned(model, info)
        return b
          .ref(PageBox.at(String(number)))
          .attrs({ role: "group", "aria-label": pageName(number), "data-page": String(number) })
          .style({
            width: `${size.width * scale * cssPerPoint}px`,
            height: `${size.height * scale * cssPerPoint}px`,
            "--total-scale-factor": String(scale * cssPerPoint),
            "--scale-round-x": "1px",
            "--scale-round-y": "1px"
          })
      }),
      /** The page's picture, drawn by pdf.js. Draw it only while the page is `drawn`. */
      canvas: p.part("canvas", (b, number: number) =>
        b.attrs({ "aria-hidden": "true" }).onMount(DrawPage({ id, load: model.load, page: number, scale, rotation: model.rotation }))),
      /** The page's text, laid over the picture, selectable, and marked where it matches find. Draw it only while the page is `drawn`. */
      textLayer: p.part("div", (b, number: number) =>
        b.onMount(
          LayText({
            id,
            page: number,
            scale,
            rotation: model.rotation,
            query: model.searchedFor,
            current: match !== undefined && match.page === number ? match.item : -1,
            // Only the match's page gets the step, so a step redraws no other page's text.
            step: match !== undefined && match.page === number ? model.findStep : -1,
            highlight: model.highlight !== null && model.highlight.page === number ? model.highlight.text : ""
          })
        )),
      /** A link on a page, one of the page's `links`: a website opens in a new tab; another page goes there. */
      link: p.part("a", (b, link: Link) =>
        b
          .attrs({
            href: link.url ?? `#page=${link.page}`,
            ...(link.url === undefined ? {} : { target: "_blank", rel: "noopener noreferrer" }),
            "aria-label": link.url ?? pageName(link.page ?? 1)
          })
          .style({ left: `${link.left * 100}%`, top: `${link.top * 100}%`, width: `${link.width * 100}%`, height: `${link.height * 100}%` })
          .on("click", () => (link.page === undefined ? undefined : Message.WentToPage({ page: link.page })), { preventDefault: true })),
      /** The password form, while `status` is `password`. */
      passwordForm: p.part("form", (b) => b.on("submit", Message.SentPassword(), { preventDefault: true })),
      /** The password field, named by `labels.password`. */
      passwordInput: p.part("input", (b) =>
        b
          .ref(PasswordField)
          .attrs({
            type: "password",
            autocomplete: "off",
            "aria-label": labels.password,
            "aria-invalid": model.wrongPassword ? "true" : "false",
            "aria-describedby": model.wrongPassword ? passwordErrorId : undefined
          })
          .value(model.passwordDraft)
          .on("input", ({ value }) => Message.TypedPassword({ value }))),
      /** Says the password was wrong, as an alert. Draw it only while `wrongPassword`. */
      passwordError: p.part("p", (b) => b.attrs({ id: passwordErrorId, role: "alert" }).children(labels.wrongPassword))
    }
  }
})

/** What `Pdf` hands its `view`: the parts the functions below style, and where the person is in the document. */
export type PdfParts = Component.Headless.Parts<typeof Pdf>

/**
 * The viewer's frame: a muted box with a hairline border that holds the
 * toolbar, find and the pages in a column, and says the current page to a
 * screen reader. Give it a height, such as `class: "h-[40rem]"`.
 */
export const PdfViewerRoot = <Msg>(
  h: Html.H<Msg>,
  pdf: Pick<PdfParts, "root" | "pageStatus">,
  options: {
    readonly class?: string | undefined
    /** Ctrl+F (Cmd+F) in the viewer opens its find. Pass `false` when you don't draw `PdfFindBar`, so the browser's own find works. `true` by default. */
    readonly find?: boolean | undefined
  } = {}
) =>
  pdf.root(h.div.class(cn("flex min-h-0 flex-col overflow-hidden rounded-lg border bg-muted", options.class)), options.find !== false)
    .children(pdf.pageStatus(h.p.class("sr-only")))

/** The toolbar row, under a hairline. It wraps onto another line in a narrow viewer. Put the tools in it. */
export const PdfToolbar = <Msg>(h: Html.H<Msg>, pdf: Pick<PdfParts, "toolbar">, options: { readonly class?: string | undefined } = {}) =>
  pdf.toolbar(h.div.class(cn("flex flex-wrap items-center gap-1 border-b bg-card px-2 py-1.5", options.class)))

/**
 * A button of your own for the toolbar, drawn like the built-in tools.
 * Chain `.on("click", …)` and its icon or word. Pass `label` for an icon
 * button: it's the button's accessible name.
 */
export const PdfToolbarButton = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The button's accessible name. Pass it for an icon button; leave it out when the button shows a word. */
    readonly label?: string | undefined
    /** `icon` (28px square, the default) or `text`, padded for a word. */
    readonly size?: "icon" | "text" | undefined
    readonly class?: string | undefined
  } = {}
) =>
  h.button
    .class(cn(options.size === "text" ? buttonVariants({ variant: "ghost", size: "sm" }) : ghost, options.class))
    .attrs({ type: "button", "aria-label": options.label })

/** A short hairline between groups of tools. */
export const PdfToolbarSeparator = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.span.class(cn("mx-1 h-5 w-px bg-border", options.class)).attrs({ "aria-hidden": "true" })

/** Holds the tools that sit at the end of the toolbar, such as find and download. */
export const PdfToolbarEnd = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.span.class(cn("ms-auto flex items-center gap-1", options.class))

/** Shows and hides the contents, saying which with `aria-expanded`. Nothing when the PDF has no contents. */
export const PdfOutlineToggle = <Msg>(h: Html.H<Msg>, pdf: Pick<PdfParts, "outline" | "outlineToggle">, options: { readonly class?: string | undefined } = {}) =>
  pdf.outline.length === 0 ? "" : pdf.outlineToggle(h.button.class(cn(ghost, options.class))).children(Icon(h, { icon: PanelLeft }))

/** Goes to the page before. Its arrow turns round right to left. */
export const PdfPreviousPage = <Msg>(h: Html.H<Msg>, pdf: Pick<PdfParts, "previousPage">, options: { readonly class?: string | undefined } = {}) =>
  pdf.previousPage(h.button.class(cn(ghost, options.class))).children(Icon(h, { icon: ChevronLeft, class: "rtl:-scale-x-100" }))

/** Goes to the page after. Its arrow turns round right to left. */
export const PdfNextPage = <Msg>(h: Html.H<Msg>, pdf: Pick<PdfParts, "nextPage">, options: { readonly class?: string | undefined } = {}) =>
  pdf.nextPage(h.button.class(cn(ghost, options.class))).children(Icon(h, { icon: ChevronRight, class: "rtl:-scale-x-100" }))

/**
 * The page box and the page count beside it, "of 12". It shows the current
 * page's label, and goes to a page typed by number or label on Enter.
 */
export const PdfPageField = <Msg>(
  h: Html.H<Msg>,
  pdf: Pick<PdfParts, "pageInput" | "labels" | "ready" | "ofCount">,
  options: { readonly class?: string | undefined } = {}
) =>
  h.label.class(cn("flex items-center gap-1.5 text-xs text-muted-foreground", options.class)).children(
    h.span.class("sr-only").children(pdf.labels.page),
    pdf.pageInput(h.input.class(inputVariants({ size: "sm", class: "w-14 text-center tabular-nums" }))),
    h.span.class("tabular-nums whitespace-nowrap").children(pdf.ready ? pdf.ofCount : "")
  )

/** Zooms out a step. */
export const PdfZoomOut = <Msg>(h: Html.H<Msg>, pdf: Pick<PdfParts, "zoomOut">, options: { readonly class?: string | undefined } = {}) =>
  pdf.zoomOut(h.button.class(cn(ghost, options.class))).children(Icon(h, { icon: ZoomOut }))

/** Zooms in a step. */
export const PdfZoomIn = <Msg>(h: Html.H<Msg>, pdf: Pick<PdfParts, "zoomIn">, options: { readonly class?: string | undefined } = {}) =>
  pdf.zoomIn(h.button.class(cn(ghost, options.class))).children(Icon(h, { icon: ZoomIn }))

/** The zoom menu: fit width, fit page, and steps from 25% to 400%. */
export const PdfZoomSelect = <Msg>(h: Html.H<Msg>, pdf: Pick<PdfParts, "zoomSelect" | "zoomChoices">, options: { readonly class?: string | undefined } = {}) =>
  pdf.zoomSelect(h.select.class(inputVariants({ size: "sm", class: cn("w-28 pe-1", options.class) }))).children(
    ...pdf.zoomChoices.map((choice) => h.option.key(choice.value).attrs({ value: choice.value }).selected(choice.selected).children(choice.label))
  )

/** Turns the pages a quarter clockwise. */
export const PdfRotate = <Msg>(h: Html.H<Msg>, pdf: Pick<PdfParts, "rotate">, options: { readonly class?: string | undefined } = {}) =>
  pdf.rotate(h.button.class(cn(ghost, options.class))).children(Icon(h, { icon: RotateCw }))

/** Opens and closes find, saying which with `aria-expanded`. Pair it with `PdfFindBar`. */
export const PdfFindToggle = <Msg>(h: Html.H<Msg>, pdf: Pick<PdfParts, "findToggle">, options: { readonly class?: string | undefined } = {}) =>
  pdf.findToggle(h.button.class(cn(ghost, options.class))).children(Icon(h, { icon: Search }))

/** Downloads the document, under the `downloadName` prop when there is one. */
export const PdfDownload = <Msg>(h: Html.H<Msg>, pdf: Pick<PdfParts, "download">, options: { readonly class?: string | undefined } = {}) =>
  pdf.download(h.a.class(cn(ghost, options.class))).children(Icon(h, { icon: Download }))

/**
 * Find's bar, under the toolbar while find is open: the field, the count
 * ("3 of 17"), the previous and next match, and close. Nothing while find
 * is closed. Ctrl+F (Cmd+F) in the viewer opens it, so draw it even without
 * `PdfFindToggle`.
 */
export const PdfFindBar = <Msg>(
  h: Html.H<Msg>,
  pdf: Pick<PdfParts, "searching" | "find" | "findInput" | "findCount" | "previousMatch" | "nextMatch" | "closeFind">,
  options: { readonly class?: string | undefined } = {}
) =>
  !pdf.searching ? "" : pdf.find(h.div.class(cn("flex items-center gap-1 border-b bg-card px-2 py-1.5", options.class))).children(
    pdf.findInput(h.input.class(inputVariants({ size: "sm", class: "max-w-64 flex-1" }))),
    pdf.findCount(h.span.class("min-w-20 px-1 text-xs text-muted-foreground tabular-nums")),
    pdf.previousMatch(h.button.class(ghost)).children(Icon(h, { icon: ChevronUp })),
    pdf.nextMatch(h.button.class(ghost)).children(Icon(h, { icon: ChevronDown })),
    pdf.closeFind(h.button.class(ghost)).children(Icon(h, { icon: X }))
  )

/** The row under the toolbar that holds `PdfOutline` and `PdfPages` side by side. */
export const PdfBody = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("flex min-h-0 flex-1", options.class))

/**
 * The contents, 224px wide at the start side of the pages, while they're
 * shown: each entry indented by its depth, and the current section marked.
 * Nothing while they're hidden or the PDF has none.
 */
export const PdfOutline = <Msg>(
  h: Html.H<Msg>,
  pdf: Pick<PdfParts, "showOutline" | "outline" | "outlineNav" | "outlineItem" | "currentPage">,
  options: { readonly class?: string | undefined } = {}
) =>
  !pdf.showOutline ? "" : pdf.outlineNav(h.nav.class(cn("w-56 shrink-0 overflow-y-auto border-e bg-card p-2", options.class))).children(
    h.ul.attrs({ role: "list" }).class("m-0 grid list-none gap-px p-0").children(
      ...pdf.outline.map((entry, index) =>
        h.li.key(String(index)).children(
          pdf.outlineItem(
            h.button
              .class(cn(
                "block min-h-6 w-full truncate rounded-md py-1 pe-2 text-start text-[13px] hover:bg-accent",
                "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                entry.page === pdf.currentPage ? "font-medium text-foreground" : "text-muted-foreground"
              ))
              .style({ paddingInlineStart: `${0.5 + entry.depth * 0.75}rem` }),
            index
          ).children(entry.title)
        )
      )
    )
  )

/**
 * The pages, in a box that scrolls and takes focus, each drawn as it nears
 * the screen with its text and links over it. Until the document opens it
 * shows the loading message, the password form, or why it failed.
 */
export const PdfPages = <Msg>(
  h: Html.H<Msg>,
  pdf: Pick<
    PdfParts,
    | "status"
    | "pages"
    | "viewport"
    | "page"
    | "canvas"
    | "textLayer"
    | "link"
    | "passwordForm"
    | "passwordInput"
    | "passwordError"
    | "wrongPassword"
    | "labels"
    | "loadingText"
  >,
  options: { readonly class?: string | undefined } = {}
) => {
  const labels = pdf.labels
  const body = pdf.status === "ready"
    ? h.div.class("grid gap-4 p-4").children(
      ...pdf.pages.map((info) =>
        pdf.page(h.div.key(String(info.number)).class("relative mx-auto scroll-mt-4 bg-white shadow-sm ring-1 ring-border"), info.number).children(
          !info.drawn ? "" : pdf.canvas(h.canvas.class("absolute inset-0 block size-full"), info.number),
          !info.drawn ? "" : pdf.textLayer(h.div.class(textLayer), info.number),
          ...info.links.map((link, at) =>
            pdf.link(h.a.key(`link-${at}`).class("absolute z-10 rounded-xs hover:bg-brand/10 focus-visible:outline-2 focus-visible:outline-ring"), link)
          )
        )
      )
    )
    : pdf.status === "password"
    ? pdf.passwordForm(h.form.class("mx-auto mt-12 grid max-w-xs gap-3 rounded-lg border bg-card p-4")).children(
      h.p.class("m-0 flex items-center gap-2 text-sm font-medium").children(Icon(h, { icon: Lock }), labels.password),
      pdf.passwordInput(h.input.class(inputVariants())),
      pdf.wrongPassword ? pdf.passwordError(h.p.class("m-0 text-xs text-destructive")) : "",
      h.button.class(buttonVariants({ size: "sm" })).attrs({ type: "submit" }).children(labels.open)
    )
    : pdf.status === "failed"
    ? h.p
      .attrs({ role: "alert" })
      .class("mx-auto mt-12 flex max-w-sm items-center gap-2 text-sm text-destructive")
      .children(Icon(h, { icon: FileWarning }), labels.failed)
    : h.p
      .attrs({ role: "status" })
      .class("mx-auto mt-12 text-sm text-muted-foreground")
      .children(pdf.loadingText)
  return pdf.viewport(
    h.div.class(cn("min-w-0 flex-1 overflow-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring", options.class))
  ).children(body)
}

// The ready-made layout: every tool, in the order `PdfViewer` has always had them.
const assembled = <Msg>(h: Html.H<Msg>, pdf: PdfParts, options: { readonly class?: string | undefined; readonly download: boolean }) =>
  PdfViewerRoot(h, pdf, { class: options.class }).children(
    PdfToolbar(h, pdf).children(
      PdfOutlineToggle(h, pdf),
      PdfPreviousPage(h, pdf),
      PdfPageField(h, pdf),
      PdfNextPage(h, pdf),
      PdfToolbarSeparator(h),
      PdfZoomOut(h, pdf),
      PdfZoomSelect(h, pdf),
      PdfZoomIn(h, pdf),
      PdfRotate(h, pdf),
      PdfToolbarEnd(h).children(PdfFindToggle(h, pdf), options.download ? PdfDownload(h, pdf) : "")
    ),
    PdfFindBar(h, pdf),
    PdfBody(h).children(PdfOutline(h, pdf), PdfPages(h, pdf))
  )

const ViewerMessage = UiSchema.TaggedEnum({ Heard: { event: PdfEvents } })

/**
 * A PDF viewer: the pages, drawn by pdf.js as you scroll to them, with a
 * toolbar to move between pages, zoom, rotate, find text and download, and
 * the document's outline beside them. Text on the pages can be selected,
 * copied and read by a screen reader, and links work.
 *
 * It's `Pdf` assembled with every tool. To leave tools out, move them or add
 * your own, call `Pdf` and draw it from the parts instead.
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
  /** The download's file name. The ready-made `PdfViewer` offers a download only with it; `PdfDownload` uses it, or the browser's own name without it. */
  downloadName: Schema.optionalKey(Schema.String),
  /** Words, for another language. See `PdfViewerLabels`. */
  labels: Schema.optionalKey(Labels),
  /**
   * The page to show, from 1. It opens at this page, and goes to it again
   * whenever it changes. Keep it in step with `PageChanged`, so a jump back
   * to a page the person scrolled away from is a change. Page 1 by default.
   */
  page: Schema.optionalKey(Schema.Number),
  /** Opens with the contents shown beside the pages, when the PDF has any. Hidden by default. */
  showOutline: Schema.optionalKey(Schema.Boolean),
  /**
   * Text to mark on the current page, such as the passage a citation
   * quotes. With \`page\`, it's marked on that page. It's found as find
   * finds, ignoring case, and across lines, and scrolled into view.
   */
  highlight: Schema.optionalKey(Schema.String),
  /** Formats the zoom's percentages and the numbers in the words, as a BCP 47 tag such as "pt-BR". The browser's language when left out. */
  locale: Schema.optionalKey(Schema.String),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Null,
  message: ViewerMessage,
  events: PdfEvents
}).make({
  init: () => null,
  update: {
    Heard: ($, { event }) => $.emit(event)
  },
  view: (h) => {
    const { class: className, ...props } = h.props
    return Pdf(h, {
      key: "pdf",
      props,
      onEmit: (event) => ViewerMessage.Heard({ event }),
      view: (pdf) => assembled(h, pdf, { class: className, download: props.downloadName !== undefined })
    })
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
  "[&_::selection]:bg-brand/30 [&_[data-match]]:rounded-xs [&_[data-match]]:bg-warning/40 [&_[data-current]]:bg-brand/50",
  // A highlighted passage is underlined as well as tinted, so it never shows by colour alone.
  "[&_[data-highlight]]:bg-brand/20 [&_[data-highlight]]:underline [&_[data-highlight]]:decoration-brand [&_[data-highlight]]:decoration-2"
)

/**
 * The viewer's mounts and messages, for tests. Mounts don't run on
 * `TestHost`, so a test answers them as pdf.js would:
 * `p.mounted(PdfViewerParts.OpenDocument, PdfViewerParts.Message.Opened({ … }))`.
 */
export const PdfViewerParts = { Message, OpenDocument, DrawPage, LayText, WatchBox, passageRuns }
