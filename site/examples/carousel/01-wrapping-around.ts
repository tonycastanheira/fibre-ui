import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Carousel } from "#ui/carousel"

export const meta = { title: "Wrapping around", about: "`loop` lets Next go from the last slide back to the first, and Previous the other way." }

const tips = ["Wash your hands before and after each patient.", "Check the wristband before every dose.", "Hand over with the SBAR outline."]

const Message = UiSchema.TaggedEnum({ Slid: { index: Schema.Number } })

const Demo = Html.component({ name: "ExampleCarouselLoop", model: Schema.Struct({ index: Schema.Number }), message: Message }).make({
  init: () => ({ index: 0 }),
  update: { Slid: (_, { index }) => ({ index }) },
  view: (h, model) =>
    Carousel(h, {
      label: "Safety tips",
      loop: true,
      class: "w-full max-w-sm",
      count: tips.length,
      index: model.index,
      onIndex: (index) => Message.Slid({ index }),
      slide: (index) => h.p.class("m-0 grid h-28 place-items-center border bg-card p-6 text-center text-sm").children(tips[index] ?? "")
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "carousel-loop" })
