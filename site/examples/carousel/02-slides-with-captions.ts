import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Carousel } from "#ui/carousel"

export const meta = { title: "Slides with captions", about: "A slide can hold anything. Put the words in the slide, not only in a picture, so every slide says what it shows." }

const slides = [
  { title: "Rota", caption: "See who is on, week by week.", colour: "var(--chart-1)" },
  { title: "Handover", caption: "Notes that follow the patient, not the shift.", colour: "var(--chart-2)" },
  { title: "Reports", caption: "Staffing against demand, every morning.", colour: "var(--chart-3)" }
]

const Message = UiSchema.TaggedEnum({ Slid: { index: Schema.Number } })

const Demo = Html.component({ name: "ExampleCarouselCaptions", model: Schema.Struct({ index: Schema.Number }), message: Message }).make({
  init: () => ({ index: 0 }),
  update: { Slid: (_, { index }) => ({ index }) },
  view: (h, model) =>
    Carousel(h, {
      label: "Product tour",
      class: "w-full max-w-sm",
      count: slides.length,
      index: model.index,
      onIndex: (index) => Message.Slid({ index }),
      slide: (index) =>
        h.figure.class("m-0 grid border bg-card").children(
          h.div.class("h-28").style({ background: slides[index]?.colour ?? "" }).attr("aria-hidden", "true"),
          h.figcaption.class("grid gap-0.5 p-3 text-[13px]").children(
            h.strong.children(slides[index]?.title ?? ""),
            h.span.class("text-muted-foreground").children(slides[index]?.caption ?? "")
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "carousel-captions" })
