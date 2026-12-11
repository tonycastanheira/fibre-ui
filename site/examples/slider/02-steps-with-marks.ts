import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Slider } from "effect/ui/kit"
import { SliderControl, SliderHeader, SliderIndicator, SliderLabel, SliderRoot, SliderThumb, SliderTrack, SliderValue } from "#ui/slider"

export const meta = { title: "Steps with marks", about: "A `step` of 1 over a short scale, with the meaning of each end written under the track." }

const Message = UiSchema.TaggedEnum({ Moved: { value: Schema.Number } })

const Demo = Html.component({ name: "ExampleSliderSteps", model: Schema.Struct({ pain: Schema.Number }), message: Message }).make({
  init: () => ({ pain: 3 }),
  update: { Moved: (_, { value }) => ({ pain: value }) },
  view: (h, model) =>
    Slider(h, {
      props: { value: model.pain, min: 0, max: 10, step: 1 },
      onEmit: {
        Moved: ({ value }) => Message.Moved({ value: typeof value === "number" ? value : value[0] ?? 0 }),
        Committed: () => undefined
      },
      view: (slider) =>
        SliderRoot(h, slider, { class: "max-w-72" }).children(
          SliderHeader(h, slider).children(
            SliderLabel(h).attr("for", "slider-steps-input").children("Pain score"),
            SliderValue(h, slider).children(`${model.pain} of 10`)
          ),
          SliderControl(h, slider).children(
            SliderTrack(h, slider).children(SliderIndicator(h, slider), SliderThumb(h, slider, { input: h.input.attrs({ id: "slider-steps-input", name: "pain" }) }))
          ),
          h.div.attr("aria-hidden", "true").class("flex justify-between text-xs text-muted-foreground").children(h.span.children("None"), h.span.children("Worst"))
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "slider-steps" })
