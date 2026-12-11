import type { Html } from "effect/ui/html"
import { Slider } from "effect/ui/kit"
import { SliderControl, SliderHeader, SliderIndicator, SliderLabel, SliderRoot, SliderThumb, SliderTrack, SliderValue } from "#ui/slider"

export const meta = { title: "Disabled", about: "`disabled` fades the whole slider and takes its thumb out of the Tab order." }

export default <Msg>(h: Html.H<Msg>) =>
  Slider(h, {
    props: { value: 25, disabled: true },
    view: (slider) =>
      SliderRoot(h, slider, { class: "max-w-72" }).children(
        SliderHeader(h, slider).children(
          SliderLabel(h).attr("for", "slider-disabled-input").children("Auto-archive after"),
          SliderValue(h, slider).children("25 days")
        ),
        SliderControl(h, slider).children(
          SliderTrack(h, slider).children(SliderIndicator(h, slider), SliderThumb(h, slider, { input: h.input.attr("id", "slider-disabled-input") }))
        )
      )
  })
