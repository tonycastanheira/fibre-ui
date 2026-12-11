import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Carousel } from "#ui/carousel"

export const meta = { title: "In another language", about: "`labels` replaces the buttons' names and the \"Slide 2 of 3\" a screen reader hears." }

const Message = UiSchema.TaggedEnum({ Slid: { index: Schema.Number } })

const Demo = Html.component({ name: "ExampleCarouselLabels", model: Schema.Struct({ index: Schema.Number }), message: Message }).make({
  init: () => ({ index: 1 }),
  update: { Slid: (_, { index }) => ({ index }) },
  view: (h, model) =>
    h.div.class("w-full max-w-sm").attr("lang", "pt").children(
      Carousel(h, {
        label: "Fotografias da enfermaria",
        count: 3,
        index: model.index,
        onIndex: (index) => Message.Slid({ index }),
        labels: {
          previous: "Diapositivo anterior",
          next: "Diapositivo seguinte",
          slide: ({ count, position }) => `Diapositivo ${position} de ${count}`,
          picker: "Escolher um diapositivo"
        },
        slide: (index) => h.div.class("grid h-28 place-items-center border bg-card text-sm").children(`Quarto ${index + 1}`)
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "carousel-labels" })
