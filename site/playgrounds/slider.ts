import { Slider } from "effect/ui/kit"
import { SliderControl, SliderHeader, SliderIndicator, SliderLabel, SliderRoot, SliderThumb, SliderTrack, SliderValue } from "#ui/slider"
import { playground } from "../playground.ts"

const orientations = ["horizontal", "vertical"] as const

export default playground({
  name: "slider",
  controls: [
    { kind: "choice", name: "orientation", label: "Orientation", options: orientations, initial: "horizontal" },
    { kind: "toggle", name: "range", label: "Range", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "label", label: "Label", initial: "Brightness" }
  ],
  render: (h, values) => {
    const range = values.on("range")
    const value = range ? [30, 70] : 40
    return h.div.class(values.text("orientation") === "vertical" ? "" : "w-full max-w-72").children(
      Slider(h, {
        key: `slider-playground-${range ? "range" : "single"}`,
        props: {
          value,
          orientation: orientations.find((each) => each === values.text("orientation")) ?? "horizontal",
          disabled: values.on("disabled")
        },
        view: (slider) =>
          SliderRoot(h, slider).children(
            SliderHeader(h, slider).children(
              SliderLabel(h).attr("for", "slider-playground-input").children(values.text("label")),
              SliderValue(h, slider).children(range ? "30 to 70" : "40")
            ),
            SliderControl(h, slider).children(
              SliderTrack(h, slider).children(
                SliderIndicator(h, slider),
                ...(range
                  ? [
                    SliderThumb(h, slider, { index: 0, input: h.input.attrs({ id: "slider-playground-input", "aria-label": `${values.text("label")}, lowest` }) }),
                    SliderThumb(h, slider, { index: 1, input: h.input.attrs({ "aria-label": `${values.text("label")}, highest` }) })
                  ]
                  : [SliderThumb(h, slider, { input: h.input.attrs({ id: "slider-playground-input" }) })])
              )
            )
          )
      })
    )
  },
  code: (values) => {
    const range = values.on("range")
    const props = [
      range ? "value: model.range" : "value: model.level",
      values.text("orientation") === "vertical" ? "orientation: \"vertical\"" : "",
      values.on("disabled") ? "disabled: true" : ""
    ].filter((part) => part !== "").join(", ")
    const thumbs = range
      ? `SliderThumb(h, slider, { index: 0, input: h.input.attrs({ id: "level", "aria-label": "Lowest" }) }),
          SliderThumb(h, slider, { index: 1, input: h.input.attrs({ "aria-label": "Highest" }) })`
      : `SliderThumb(h, slider, { input: h.input.attrs({ id: "level" }) })`
    return `Slider(h, {
  props: { ${props} },
  onEmit: {
    Moved: ({ value }) => Msg.Moved({ value }),
    Committed: () => undefined
  },
  view: (slider) =>
    SliderRoot(h, slider).children(
      SliderHeader(h, slider).children(
        SliderLabel(h).attr("for", "level").children(${JSON.stringify(values.text("label"))}),
        SliderValue(h, slider)
      ),
      SliderControl(h, slider).children(
        SliderTrack(h, slider).children(
          SliderIndicator(h, slider),
          ${thumbs}
        )
      )
    )
})`
  }
})
