// The PDF viewer without pdf.js: mounts don't run on TestHost, so each test
// answers the document mount, and the scroll box's, as the browser would.
// Drawing, the text layer and real files are checked in Chromium
// (e2e/pdf-viewer.e2e.ts).
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import {
  Pdf,
  PdfBody,
  PdfEvents,
  PdfFindBar,
  PdfNextPage,
  PdfOutline,
  PdfPageField,
  PdfPages,
  PdfPreviousPage,
  PdfToolbar,
  PdfToolbarButton,
  PdfToolbarEnd,
  PdfToolbarSeparator,
  PdfViewer,
  PdfViewerParts,
  PdfViewerRoot
} from "../ui/pdf-viewer.ts"

const { LayText, Message, OpenDocument, passageRuns, WatchBox } = PdfViewerParts

const mount = (props: Partial<typeof PdfViewer.props.Type>) =>
  HtmlPlay.make(PdfViewer, { src: "/handbook.pdf", workerSrc: "/worker.js", ...props })
type P = Effect.Success<ReturnType<typeof mount>>

const run = (steps: (p: P) => Effect.Effect<void, unknown>, props: Partial<typeof PdfViewer.props.Type> = {}) =>
  Effect.runPromise(
    mount(props).pipe(
      Effect.flatMap(steps),
      Effect.scoped,
      Effect.provide(TestHost.layer())
    ) as Effect.Effect<void>
  )

// Three US Letter pages, the first labelled "i", and a two-level outline.
const pages = [
  { width: 612, height: 792, label: "i" },
  { width: 612, height: 792, label: "1" },
  { width: 612, height: 792, label: "2" }
]
const outline = [
  { title: "Introduction", page: 1, depth: 0 },
  { title: "Shifts", page: 2, depth: 0 },
  { title: "Nights", page: 3, depth: 1 }
]

const open = (p: Pick<P, "mounted">) =>
  Effect.gen(function*() {
    yield* p.mounted(OpenDocument, Message.Started({ load: 1, document: "doc#1" }))
    yield* p.mounted(OpenDocument, Message.Opened({ load: 1, title: "Ward handbook", pages, outline }))
    // A box 816px wide and 600 tall: at page-width, a page is exactly 1:1 less the padding.
    yield* p.mounted(WatchBox, Message.Scrolled({ top: 0, width: 816 + 32, height: 600 }))
  })

const pageBox = Locator.inside(HtmlLocator.role("toolbar"), Locator.tag("input"))
const loading = (text: string) => Locator.and(HtmlLocator.role("status"), Locator.text(text))
// The polite region that says the current page.
const status = Locator.and(Locator.tag("p"), Locator.attr("role", "status"), Locator.className("sr-only"))

describe("PdfViewer", () => {
  test("says it's opening, then the percentage, before the document is open", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* p.expect(loading("Opening the document…")).toHaveCount(1)
        yield* p.mounted(OpenDocument, Message.Started({ load: 1, document: "doc#1" }))
        yield* p.mounted(OpenDocument, Message.Progressed({ load: 1, percent: 40 }))
        yield* p.expect(loading("Opening the document, 40%")).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("group", { name: "Document" })).toExist()
        // No "of 0" while nothing is open.
        yield* p.expect(Locator.text("of 0")).toHaveCount(0)
      })
    ))

  test("writes the numbers in its words for the locale, and hands each label function one object", () =>
    run((p) =>
      Effect.gen(function*() {
        const numbers = new Intl.NumberFormat("ar-EG")
        const percent = new Intl.NumberFormat("ar-EG", { style: "percent" })
        yield* p.mounted(OpenDocument, Message.Started({ load: 1, document: "doc#1" }))
        yield* p.mounted(OpenDocument, Message.Progressed({ load: 1, percent: 40 }))
        yield* p.expect(loading(`Abrindo, ${percent.format(0.4)}`)).toHaveCount(1)
        yield* open(p)
        yield* p.expect(Locator.and(Locator.tag("span"), Locator.text(`de ${numbers.format(3)}`))).toHaveCount(1)
        yield* p.expect(Locator.inside(HtmlLocator.role("toolbar"), Locator.text("3"))).toHaveCount(0)
      }), {
      locale: "ar-EG",
      labels: { of: ({ count }) => `de ${count}`, loading: ({ percent }) => (percent === undefined ? "Abrindo" : `Abrindo, ${percent}`) }
    }))

  test("names the viewer by the PDF's title and each page by its label and number", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* open(p)
        yield* p.expect(HtmlLocator.role("group", { name: "Ward handbook" })).toExist()
        yield* p.expect(HtmlLocator.role("region", { name: "Page i (1 of 3)" })).toExist()
        yield* p.expect(HtmlLocator.role("region", { name: "Page 1 (2 of 3)" })).toExist()
        yield* p.expect(pageBox).toHaveValue("i")
        yield* p.expect(Locator.and(Locator.tag("span"), Locator.text("of 3"))).toHaveCount(1)
        yield* p.expect(status).toHaveText("Page i (1 of 3)")
      })
    ))

  test("a label names the viewer over the PDF's own title", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* open(p)
        yield* p.expect(HtmlLocator.role("group", { name: "Visiting policy" })).toExist()
      }), { label: "Visiting policy" }))

  test("sizes pages to the box at page-width, and at 100% as on paper", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* open(p)
        yield* p.expect(Locator.attr("data-page", "1")).toHaveAttribute("style", /width:816px;height:1056px/)
        yield* p.change(HtmlLocator.role("combobox", { name: "Zoom" }), "0.5")
        yield* p.expect(Locator.attr("data-page", "1")).toHaveAttribute("style", /width:408px;height:528px/)
        yield* p.click(HtmlLocator.role("button", { name: "Zoom in" }))
        yield* p.expect(Locator.attr("data-page", "1")).toHaveAttribute("style", /width:612px;height:792px/)
        yield* p.click(HtmlLocator.role("button", { name: "Rotate clockwise" }))
        yield* p.expect(Locator.attr("data-page", "1")).toHaveAttribute("style", /width:792px;height:612px/)
      })
    ))

  test("follows the scroll: the current page, and draws only the pages near the screen", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* open(p)
        // Pages are 1056px tall with 16px between: page 2 starts at 1088.
        yield* p.expect(Locator.tag("canvas")).toHaveCount(2)
        yield* p.mounted(WatchBox, Message.Scrolled({ top: 1000, width: 848, height: 600 }))
        yield* p.expect(pageBox).toHaveValue("1")
        yield* p.expect(status).toHaveText("Page 1 (2 of 3)")
        yield* p.expect(Locator.tag("canvas")).toHaveCount(3)
        // At the very end, the last page is current even though it starts lower down.
        yield* p.mounted(WatchBox, Message.Scrolled({ top: 3248 - 600, width: 848, height: 600 }))
        yield* p.expect(status).toHaveText("Page 2 (3 of 3)")
      })
    ))

  test("goes to a page typed by label or by number, and Escape puts the current one back", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* open(p)
        yield* p.type(pageBox, "2")
        yield* p.keydown(pageBox, "Enter")
        // "2" is the label of the third page.
        yield* p.expect(status).toHaveText("Page 2 (3 of 3)")
        yield* p.type(pageBox, "zzz")
        yield* p.keydown(pageBox, "Escape")
        yield* p.expect(pageBox).toHaveValue("2")
        yield* p.click(HtmlLocator.role("button", { name: "Previous page" }))
        yield* p.expect(status).toHaveText("Page 1 (2 of 3)")
      })
    ))

  test("opens the contents, marks the current section, and goes to a section", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* open(p)
        const toggle = HtmlLocator.role("button", { name: "Contents" })
        yield* p.expect(toggle).toHaveAttribute("aria-expanded", "false")
        yield* p.click(toggle)
        yield* p.expect(toggle).toHaveAttribute("aria-expanded", "true")
        const nav = HtmlLocator.role("navigation", { name: "Contents" })
        yield* p.expect(Locator.inside(nav, HtmlLocator.role("button", { name: "Introduction" }))).toHaveAttribute("aria-current", "location")
        yield* p.click(Locator.inside(nav, HtmlLocator.role("button", { name: "Nights" })))
        yield* p.expect(status).toHaveText("Page 2 (3 of 3)")
        yield* p.expect(Locator.inside(nav, HtmlLocator.role("button", { name: "Nights" }))).toHaveAttribute("aria-current", "location")
      })
    ))

  test("has no contents button for a PDF with no outline", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* p.mounted(OpenDocument, Message.Started({ load: 1, document: "doc#1" }))
        yield* p.mounted(OpenDocument, Message.Opened({ load: 1, title: "", pages, outline: [] }))
        yield* p.expect(HtmlLocator.role("button", { name: "Contents" })).toHaveCount(0)
      })
    ))

  test("draws a page's links as links: a website in a new tab, another page by its name", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* open(p)
        yield* p.mounted(
          Locator.inside(Locator.attr("data-page", "1"), Locator.tag("canvas")),
          PdfViewerParts.DrawPage,
          Message.DrewPage({
            load: 1,
            page: 1,
            links: [
              { left: 0.1, top: 0.2, width: 0.3, height: 0.05, page: 3 },
              { left: 0.1, top: 0.3, width: 0.3, height: 0.05, url: "https://example.com/rota" }
            ]
          })
        )
        const toPage = HtmlLocator.role("link", { name: "Page 2 (3 of 3)" })
        yield* p.expect(toPage).toHaveAttribute("style", /left:10%;top:20%/)
        yield* p.expect(HtmlLocator.role("link", { name: "https://example.com/rota" })).toHaveAttributes({
          target: "_blank",
          rel: "noopener noreferrer"
        })
        yield* p.click(toPage)
        yield* p.expect(status).toHaveText("Page 2 (3 of 3)")
      })
    ))

  test("asks for a password, says when it was wrong, and reopens with the new one", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* p.mounted(OpenDocument, Message.Started({ load: 1, document: "doc#1" }))
        yield* p.mounted(OpenDocument, Message.NeedsPassword({ load: 1, wrong: false }))
        const field = HtmlLocator.label("This document needs a password.")
        yield* p.expect(field).toHaveAttribute("aria-invalid", "false")
        yield* p.expect(HtmlLocator.role("alert")).toHaveCount(0)
        yield* p.type(field, "ward")
        yield* p.submit(Locator.tag("form"))
        yield* p.mounted(OpenDocument, Message.Started({ load: 2, document: "doc#2" }))
        yield* p.mounted(OpenDocument, Message.NeedsPassword({ load: 2, wrong: true }))
        yield* p.expect(HtmlLocator.role("alert")).toHaveText("That password is wrong. Try again.")
        yield* p.expect(field).toHaveAttribute("aria-invalid", "true")
        yield* p.expect(field).toHaveAttribute("aria-describedby", /password.*error/)
      })
    ))

  test("says when the document can't be opened", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* p.mounted(OpenDocument, Message.Started({ load: 1, document: "doc#1" }))
        yield* p.mounted(OpenDocument, Message.Failed({ load: 1, reason: "404" }))
        yield* p.expect(HtmlLocator.role("alert")).toHaveText("The document couldn't be opened.")
      })
    ))

  test("ignores news from a load that has been replaced", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* p.mounted(OpenDocument, Message.Started({ load: 2, document: "doc#2" }))
        yield* p.mounted(OpenDocument, Message.Failed({ load: 1, reason: "old" }))
        yield* p.expect(HtmlLocator.role("alert")).toHaveCount(0)
        yield* p.expect(loading("Opening the document…")).toHaveCount(1)
      })
    ))

  test("opens find, says when nothing matches, and closes it with Escape", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* open(p)
        const toggle = HtmlLocator.role("button", { name: "Find in document" })
        yield* p.click(toggle)
        yield* p.expect(toggle).toHaveAttribute("aria-expanded", "true")
        const field = HtmlLocator.role("searchbox", { name: "Find" })
        yield* p.type(field, "matron")
        // No document is really open here, so nothing matches.
        yield* p.expect(Locator.inside(HtmlLocator.role("search"), HtmlLocator.role("status"))).toHaveText("No matches")
        yield* p.keydown(field, "Escape")
        yield* p.expect(HtmlLocator.role("search")).toHaveCount(0)
        // The field went with the bar, so focus goes to the pages, not the body.
        yield* p.expect(HtmlLocator.role("region", { name: "Ward handbook" })).toBeFocused()
        // The close button does the same; the toggle keeps focus on itself.
        yield* p.click(toggle)
        yield* p.click(HtmlLocator.role("button", { name: "Close find" }))
        yield* p.expect(HtmlLocator.role("region", { name: "Ward handbook" })).toBeFocused()
      })
    ))

  test("Ctrl+F opens find, and Ctrl with + and - zoom, inside the viewer only", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* open(p)
        const viewer = HtmlLocator.role("group", { name: "Ward handbook" })
        yield* p.keydown(viewer, "f", { ctrl: true })
        yield* p.expect(HtmlLocator.role("search")).toExist()
        yield* p.keydown(viewer, "=", { ctrl: true })
        // From page-width (100% here) up a step.
        yield* p.expect(Locator.attr("data-page", "1")).toHaveAttribute("style", /width:1020px/)
        yield* p.keydown(viewer, "0", { meta: true })
        yield* p.expect(Locator.attr("data-page", "1")).toHaveAttribute("style", /width:816px/)
        yield* p.keydown(viewer, "p", { ctrl: true })
        yield* p.expectIgnored()
      })
    ))

  test("offers a download only with a file name", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("link", { name: "Download" })).toHaveCount(0)
      })
    ).then(() =>
      run((p) =>
        Effect.gen(function*() {
          yield* p.expect(HtmlLocator.role("link", { name: "Download" })).toHaveAttributes({
            href: "/handbook.pdf",
            download: "handbook.pdf"
          })
        }), { downloadName: "handbook.pdf" })
    ))

  test("speaks another language through labels", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* open(p)
        yield* p.expect(HtmlLocator.role("button", { name: "Página seguinte" })).toExist()
        yield* p.expect(HtmlLocator.role("region", { name: "Página i (1 de 3)" })).toExist()
      }), {
      labels: {
        nextPage: "Página seguinte",
        pageName: ({ count, label, number }) =>
          label === String(number) ? `Página ${number} de ${count}` : `Página ${label} (${number} de ${count})`
      }
    }))
})

describe("PdfViewer events and page", () => {
  test("emits Opened with the page count and title, and PageChanged as the page moves", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* open(p)
        yield* p.click(HtmlLocator.role("button", { name: "Next page" }))
        yield* p.mounted(WatchBox, Message.Scrolled({ top: 3248 - 600, width: 848, height: 600 }))
        expect(p.root.emitted).toEqual([
          PdfEvents.Opened({ pages: 3, title: "Ward handbook" }),
          PdfEvents.PageChanged({ page: 2, label: "1", count: 3 }),
          PdfEvents.PageChanged({ page: 3, label: "2", count: 3 })
        ])
      })
    ))

  test("emits Failed with the reason", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* p.mounted(OpenDocument, Message.Started({ load: 1, document: "doc#1" }))
        yield* p.mounted(OpenDocument, Message.Failed({ load: 1, reason: "Missing PDF" }))
        expect(p.root.emitted).toEqual([PdfEvents.Failed({ reason: "Missing PDF" })])
      })
    ))

  test("opens at the `page` prop, and goes to it again when it changes", () =>
    run((p) =>
      Effect.gen(function*() {
        // The box reports its size before the document opens; once open, it
        // scrolls to page 2, which the browser would report as a scroll.
        yield* p.mounted(OpenDocument, Message.Started({ load: 1, document: "doc#1" }))
        yield* p.mounted(WatchBox, Message.Scrolled({ top: 0, width: 848, height: 600 }))
        yield* p.mounted(OpenDocument, Message.Opened({ load: 1, title: "Ward handbook", pages, outline }))
        yield* p.expect(status).toHaveText("Page 1 (2 of 3)")
        expect(p.root.emitted).toEqual([
          PdfEvents.Opened({ pages: 3, title: "Ward handbook" }),
          PdfEvents.PageChanged({ page: 2, label: "1", count: 3 })
        ])
        p.root.setProps({ src: "/handbook.pdf", workerSrc: "/worker.js", page: 3 })
        yield* p.expect(status).toHaveText("Page 2 (3 of 3)")
        expect(p.root.emitted.at(-1)).toEqual(PdfEvents.PageChanged({ page: 3, label: "2", count: 3 }))
      }), { page: 2 }))

  test("opens with the contents shown", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* open(p)
        yield* p.expect(HtmlLocator.role("navigation", { name: "Contents" })).toExist()
        yield* p.expect(HtmlLocator.role("button", { name: "Contents" })).toHaveAttribute("aria-expanded", "true")
      }), { showOutline: true }))
})

describe("PdfViewer highlight", () => {
  // The text layer's mount for a page, as the viewer asks for it at 100% with nothing found.
  const textOf = (page: number, highlight: string) =>
    LayText({ id: "doc#1", page, scale: 1, rotation: 0, query: "", current: -1, step: -1, highlight })

  test("finds a passage across the text runs it spans, ignoring spaces and case", () => {
    const runs = ["Shift pattern", "", "Day shifts run from 07:30 to 20:00.", "Night shifts run from 19:30 to 08:00.", "Handover takes thirty minutes."]
    expect(passageRuns({ runs, passage: "night shifts run from 19:30 to 08:00.\nHandover  takes" })).toEqual([3, 4])
    expect(passageRuns({ runs, passage: "Day shifts" })).toEqual([2])
    expect(passageRuns({ runs, passage: "Weekend shifts" })).toEqual([])
    expect(passageRuns({ runs, passage: "  " })).toEqual([])
  })

  test("marks the passage on the page it opens at", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* open(p)
        yield* p.expectMount(textOf(2, "Handover takes thirty minutes."))
        yield* p.expectMount(textOf(1, ""))
      }), { page: 2, highlight: "Handover takes thirty minutes." }))

  test("a new highlight goes to its page and marks it there", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* open(p)
        yield* p.expectMount(textOf(1, ""))
        p.root.setProps({ src: "/handbook.pdf", workerSrc: "/worker.js", page: 2, highlight: "Night shifts" })
        yield* p.expect(status).toHaveText("Page 1 (2 of 3)")
        yield* p.expectMount(textOf(2, "Night shifts"))
        // Cleared, nothing is marked.
        p.root.setProps({ src: "/handbook.pdf", workerSrc: "/worker.js", page: 2 })
        yield* p.expectMount(textOf(2, ""))
      })
    ))

  test("formats the zoom's percentages for the locale", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* open(p)
        yield* p.expect(Locator.and(Locator.tag("option"), Locator.attr("value", "0.25"))).toHaveText(
          new Intl.NumberFormat("tr", { style: "percent" }).format(0.25)
        )
      }), { locale: "tr" }))
})

// A viewer drawn from the parts: some tools left out, one of its own added,
// and the page it's on kept by the parent.
const CustomMessage = UiSchema.TaggedEnum({ Printed: {}, Read: { page: Schema.Number } })
const Custom = Html.component({
  name: "CustomPdf",
  model: Schema.Struct({ printed: Schema.Number, page: Schema.Number }),
  message: CustomMessage
}).make({
  init: () => ({ printed: 0, page: 1 }),
  update: {
    Printed: ($) => ({ ...$.model, printed: $.model.printed + 1 }),
    Read: ($, { page }) => ({ ...$.model, page })
  },
  view: (h, model) =>
    h.div.children(
      h.p.attr("data-testid", "parent").children(`Printed ${model.printed}, on page ${model.page}`),
      Pdf(h, {
        key: "custom",
        props: { src: "/handbook.pdf", workerSrc: "/worker.js" },
        onEmit: { PageChanged: ({ page }) => CustomMessage.Read({ page }), Opened: () => undefined, Failed: () => undefined },
        view: (pdf) =>
          PdfViewerRoot(h, pdf, { class: "h-96" }).children(
            PdfToolbar(h, pdf).children(
              PdfPreviousPage(h, pdf),
              PdfPageField(h, pdf),
              PdfNextPage(h, pdf),
              PdfToolbarSeparator(h),
              pdf.goTo(PdfToolbarButton(h, { size: "text" }), 3).children("Last page"),
              PdfToolbarEnd(h).children(PdfToolbarButton(h, { label: "Print" }).on("click", CustomMessage.Printed()))
            ),
            PdfFindBar(h, pdf),
            PdfBody(h).children(PdfOutline(h, pdf), PdfPages(h, pdf))
          )
      })
    )
})

describe("Pdf parts", () => {
  const runCustom = (steps: (p: Effect.Success<ReturnType<typeof mountCustom>>) => Effect.Effect<void, unknown>) =>
    Effect.runPromise(mountCustom().pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)
  const mountCustom = () => HtmlPlay.make(Custom, {})
  const parent = Locator.attr("data-testid", "parent")

  test("draws only the tools placed, and a tool of the parent's own", () =>
    runCustom((p) =>
      Effect.gen(function*() {
        yield* open(p)
        yield* p.expect(HtmlLocator.role("toolbar", { name: "Document tools" })).toExist()
        yield* p.expect(HtmlLocator.role("button", { name: "Rotate clockwise" })).toHaveCount(0)
        yield* p.expect(HtmlLocator.role("combobox", { name: "Zoom" })).toHaveCount(0)
        yield* p.expect(HtmlLocator.role("link", { name: "Download" })).toHaveCount(0)
        yield* p.click(HtmlLocator.role("button", { name: "Print" }))
        yield* p.expect(parent).toHaveText("Printed 1, on page 1")
      })
    ))

  test("a goTo button and the page tools tell the parent the page", () =>
    runCustom((p) =>
      Effect.gen(function*() {
        yield* open(p)
        yield* p.click(HtmlLocator.role("button", { name: "Last page" }))
        yield* p.expect(parent).toHaveText("Printed 0, on page 3")
        yield* p.expect(status).toHaveText("Page 2 (3 of 3)")
        yield* p.click(HtmlLocator.role("button", { name: "Previous page" }))
        yield* p.expect(parent).toHaveText("Printed 0, on page 2")
      })
    ))

  test("Ctrl+F still opens find through the root, without a find button", () =>
    runCustom((p) =>
      Effect.gen(function*() {
        yield* open(p)
        yield* p.keydown(HtmlLocator.role("group", { name: "Ward handbook" }), "f", { ctrl: true })
        yield* p.expect(HtmlLocator.role("searchbox", { name: "Find" })).toExist()
      })
    ))
})

// Only the page tools, with Ctrl+F left to the browser.
const Minimal = Html.component({ name: "MinimalPdf", model: Schema.Null, message: Schema.Never }).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Pdf(h, {
      key: "minimal",
      props: { src: "/handbook.pdf", workerSrc: "/worker.js" },
      view: (pdf) =>
        PdfViewerRoot(h, pdf, { find: false }).children(
          PdfToolbar(h, pdf).children(PdfPreviousPage(h, pdf), PdfPageField(h, pdf), PdfNextPage(h, pdf)),
          PdfBody(h).children(PdfPages(h, pdf))
        )
    })
})

test("with find: false, Ctrl+F is left to the browser and Ctrl+= still zooms", () =>
  Effect.runPromise(
    HtmlPlay.make(Minimal, {}).pipe(
      Effect.flatMap((p) =>
        Effect.gen(function*() {
          yield* open(p)
          const viewer = HtmlLocator.role("group", { name: "Ward handbook" })
          yield* p.keydown(viewer, "f", { ctrl: true })
          yield* p.expectIgnored()
          yield* p.keydown(viewer, "=", { ctrl: true })
          yield* p.expect(Locator.attr("data-page", "1")).toHaveAttribute("style", /width:1020px/)
        })
      ),
      Effect.scoped,
      Effect.provide(TestHost.layer())
    ) as Effect.Effect<void>
  ))
