import { Slider } from "effect/ui/kit"
import { SliderControl, SliderHeader, SliderIndicator, SliderLabel, SliderRoot, SliderThumb, SliderTrack, SliderValue } from "../../ui/slider.ts"
import type { LabelFixture } from "./fixture.ts"

// No words of its own: the label, the value's text and the thumb's name come from the caller.
export default {
  component: "slider",
  english: {},
  view: (h) =>
    Slider(h, {
      props: { value: 40, min: 0, max: 100, step: 1 },
      onEmit: { Moved: () => undefined, Committed: () => undefined },
      view: (slider) =>
        SliderRoot(h, slider).children(
          SliderHeader(h, slider).children(SliderLabel(h).attr("for", "volume").children("Volume"), SliderValue(h, slider).children("40 %")),
          SliderControl(h, slider).children(
            SliderTrack(h, slider).children(SliderIndicator(h, slider), SliderThumb(h, slider, { input: h.input.attrs({ id: "volume" }) }))
          )
        )
    })
} satisfies LabelFixture
