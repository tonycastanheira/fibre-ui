import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { PdfViewer } from "#ui/pdf-viewer"
import { Citation, type Source, Sources } from "#ui/sources"
import handbook from "../../assets/ward-handbook.pdf?url&no-inline"
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url"

export const meta = {
  title: "Open the passage in a PDF",
  about:
    "Each source has a `page` and a `passage`, so its citation previews the words on hover or focus. `onOpen` opens the PDF viewer at the page, with the passage highlighted, instead of following the link."
}

const sources: ReadonlyArray<Source> = [
  {
    id: "nights",
    title: "Ward handbook: shift pattern",
    url: handbook,
    site: "Ward handbook",
    page: 2,
    passage: "Night shifts run from 19:30 to 08:00. Handover takes thirty minutes."
  },
  {
    id: "matron",
    title: "Ward handbook: contacts",
    url: handbook,
    site: "Ward handbook",
    page: 3,
    passage: "Duty matron: bleep 312."
  }
]

const Message = UiSchema.TaggedEnum({ Opened: { id: Schema.String } })

const Demo = Html.component({
  name: "ExampleSourcesPdf",
  model: Schema.Struct({ opened: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ opened: null }),
  update: { Opened: (_, { id }) => ({ opened: id }) },
  view: (h, model) => {
    const opened = sources.find((source) => source.id === model.opened)
    const onOpen = (source: Source) => Message.Opened({ id: source.id })
    return h.div.class("grid w-full max-w-2xl gap-3 text-[14px]").children(
      h.p.class("m-0 leading-relaxed").children(
        "The night shift hands over to the day shift at half past seven",
        Citation(h, { index: 1, source: sources[0]!, onOpen }),
        ". Out of hours, bleep the duty matron",
        Citation(h, { index: 2, source: sources[1]!, onOpen }),
        "."
      ),
      Sources(h, { sources, onOpen }),
      // The viewer opens at the source's page, with its passage highlighted.
      opened === undefined
        ? ""
        : PdfViewer(h, {
          key: "sources-pdf",
          props: {
            src: handbook,
            workerSrc,
            label: "Ward handbook",
            class: "h-96 w-full",
            ...(opened.page === undefined ? {} : { page: opened.page }),
            ...(opened.passage === undefined ? {} : { highlight: opened.passage })
          }
        })
    )
  }
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "sources-pdf-example" })
