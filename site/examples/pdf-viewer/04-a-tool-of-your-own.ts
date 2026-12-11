import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { BookmarkPlus } from "lucide"
import { buttonVariants } from "#ui/button"
import { Icon } from "#ui/icon"
import {
  Pdf,
  PdfBody,
  PdfFindBar,
  PdfFindToggle,
  PdfNextPage,
  PdfOutline,
  PdfOutlineToggle,
  PdfPageField,
  PdfPages,
  PdfPreviousPage,
  PdfToolbar,
  PdfToolbarButton,
  PdfToolbarEnd,
  PdfViewerRoot
} from "#ui/pdf-viewer"
import handbook from "../../assets/ward-handbook.pdf?url&no-inline"
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url"

export const meta = { title: "A tool of your own", about: "Built from the parts: no zoom or rotate, and a bookmark button of its own. `PageChanged` tells the page, and the `page` prop goes back to a bookmark." }

const Message = UiSchema.TaggedEnum({ Read: { page: Schema.Number }, Marked: {}, Went: { page: Schema.Number } })

const Demo = Html.component({
  name: "ExamplePdfBookmarks",
  model: Schema.Struct({ page: Schema.Number, marks: Schema.Array(Schema.Number) }),
  message: Message
}).make({
  init: () => ({ page: 1, marks: [] }),
  update: {
    Read: ($, { page }) => ({ ...$.model, page }),
    Marked: ($) => ($.model.marks.includes($.model.page) ? $.model : { ...$.model, marks: [...$.model.marks, $.model.page].sort((a, b) => a - b) }),
    Went: ($, { page }) => ({ ...$.model, page })
  },
  view: (h, model) =>
    h.div.class("grid w-full gap-3").children(
      Pdf(h, {
        key: "pdf-bookmarks",
        // The viewer goes to `page` when it changes, and says where it is with PageChanged.
        props: { src: handbook, workerSrc, label: "Ward handbook, with bookmarks", page: model.page },
        onEmit: { PageChanged: ({ page }) => Message.Read({ page }), Opened: () => undefined, Failed: () => undefined },
        view: (pdf) =>
          PdfViewerRoot(h, pdf, { class: "h-96 w-full" }).children(
            PdfToolbar(h, pdf).children(
              PdfOutlineToggle(h, pdf),
              PdfPreviousPage(h, pdf),
              PdfPageField(h, pdf),
              PdfNextPage(h, pdf),
              PdfToolbarEnd(h).children(
                PdfToolbarButton(h, { label: "Bookmark this page" }).on("click", Message.Marked()).children(Icon(h, { icon: BookmarkPlus })),
                PdfFindToggle(h, pdf)
              )
            ),
            PdfFindBar(h, pdf),
            PdfBody(h).children(PdfOutline(h, pdf), PdfPages(h, pdf))
          )
      }),
      model.marks.length === 0
        ? h.p.class("m-0 text-[13px] text-muted-foreground").children("No bookmarks yet.")
        : h.nav.attr("aria-label", "Bookmarks").class("flex flex-wrap gap-2").children(
          ...model.marks.map((page) =>
            h.button
              .key(String(page))
              .class(buttonVariants({ variant: "outline", size: "sm" }))
              .attrs({ type: "button", ...(page === model.page ? { "aria-current": "page" } : {}) })
              .on("click", Message.Went({ page }))
              .children(`Page ${page}`)
          )
        )
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "pdf-bookmarks-demo" })
