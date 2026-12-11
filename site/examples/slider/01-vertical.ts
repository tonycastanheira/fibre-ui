import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Slider } from "effect/ui/kit"
import { SliderControl, SliderIndicator, SliderRoot, SliderThumb, SliderTrack, SliderValue } from "#ui/slider"

export const meta = { title: "Vertical", about: "`orientation: \"vertical\"` stands the track up, 180px tall, with the lowest value at the bottom. `ArrowUp` raises it." }

const Message = UiSchema.TaggedEnum({ Moved: { value: Schema.Number } })

const Demo = Html.component({ name: "ExampleSliderVertical", model: Schema.Struct({ volume: Schema.Number }), message: Message }).make({
  init: () => ({ volume: 70 }),
  update: { Moved: (_, { value }) => ({ volume: value }) },
  view: (h, model) =>
    Slider(h, {
      props: { value: model.volume, orientation: "vertical" },
      onEmit: {
        Moved: ({ value }) => Message.Moved({ value: typeof value === "number" ? value : value[0] ?? 0 }),
        Committed: () => undefined
      },
      view: (slider) =>
        SliderRoot(h, slider).children(
          SliderControl(h, slider).children(
            SliderTrack(h, slider).children(SliderIndicator(h, slider), SliderThumb(h, slider, { input: h.input.attr("aria-label", "Alarm volume") }))
          ),
          SliderValue(h, slider).children(`${model.volume}%`)
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "slider-vertical" })
