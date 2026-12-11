import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Slider } from "effect/ui/kit"
import { SliderControl, SliderHeader, SliderIndicator, SliderLabel, SliderRoot, SliderThumb, SliderTrack, SliderValue } from "#ui/slider"
import { playground } from "../playground.ts"

const orientations = ["horizontal", "vertical"] as const

const Message = UiSchema.TaggedEnum({ Moved: { value: Schema.Union([Schema.Number, Schema.Array(Schema.Number)]) } })

// The value lives here, so dragging, pressing the track and the keys move the
// thumbs. Turning Range on or off starts it again (the preview's key changes).
const Preview = Html.component({
  name: "PlaygroundSliderPreview",
  props: Schema.Struct({
    orientation: Schema.Literals(orientations),
    range: Schema.Boolean,
    disabled: Schema.Boolean,
    label: Schema.String
  }),
  model: Schema.Struct({ value: Schema.Union([Schema.Number, Schema.Array(Schema.Number)]) }),
  message: Message
}).make({
  init: ({ props }) => ({ value: props.range ? [30, 70] : 40 }),
  update: { Moved: (_, { value }) => ({ value }) },
  view: (h, model) => {
    const value = model.value
    const shown = typeof value === "number" ? String(value) : `${value[0] ?? 0} to ${value[1] ?? 0}`
    return h.div.class(h.props.orientation === "vertical" ? "" : "w-72 max-w-full").children(
      Slider(h, {
        key: "slider-playground",
        props: { value, orientation: h.props.orientation, disabled: h.props.disabled },
        onEmit: { Moved: ({ value }) => Message.Moved({ value }), Committed: () => undefined },
        view: (slider) =>
          SliderRoot(h, slider).attrs(h.props.range ? { "aria-labelledby": "slider-playground-label" } : {}).children(
            SliderHeader(h, slider).children(
              h.props.range
                ? SliderLabel(h).attr("id", "slider-playground-label").children(h.props.label)
                : SliderLabel(h).attr("for", "slider-playground-input").children(h.props.label),
              SliderValue(h, slider).children(shown)
            ),
            SliderControl(h, slider).children(
              SliderTrack(h, slider).children(
                SliderIndicator(h, slider),
                ...(h.props.range
                  ? [
                    SliderThumb(h, slider, { index: 0, input: h.input.attr("aria-label", "Lowest") }),
                    SliderThumb(h, slider, { index: 1, input: h.input.attr("aria-label", "Highest") })
                  ]
                  : [SliderThumb(h, slider, { input: h.input.attr("id", "slider-playground-input") })])
              )
            )
          )
      })
    )
  }
})

export default playground({
  name: "slider",
  controls: [
    { kind: "choice", name: "orientation", label: "Orientation", options: orientations, initial: "horizontal" },
    { kind: "toggle", name: "range", label: "Range", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "label", label: "Label", initial: "Brightness" }
  ],
  render: (h, values) =>
    Preview(h, {
      key: `slider-playground-preview-${values.on("range") ? "range" : "single"}`,
      props: {
        orientation: orientations.find((each) => each === values.text("orientation")) ?? "horizontal",
        range: values.on("range"),
        disabled: values.on("disabled"),
        label: values.text("label")
      }
    }),
  code: (values) => {
    const range = values.on("range")
    const props = [
      range ? "value: model.range" : "value: model.level",
      values.text("orientation") === "vertical" ? "orientation: \"vertical\"" : "",
      values.on("disabled") ? "disabled: true" : ""
    ].filter((part) => part !== "").join(", ")
    const label = JSON.stringify(values.text("label"))
    const header = range
      ? `SliderLabel(h).attr("id", "level-label").children(${label}),
        SliderValue(h, slider).children(\`\${model.range[0]} to \${model.range[1]}\`)`
      : `SliderLabel(h).attr("for", "level").children(${label}),
        SliderValue(h, slider).children(String(model.level))`
    const thumbs = range
      ? `SliderThumb(h, slider, { index: 0, input: h.input.attr("aria-label", "Lowest") }),
          SliderThumb(h, slider, { index: 1, input: h.input.attr("aria-label", "Highest") })`
      : `SliderThumb(h, slider, { input: h.input.attr("id", "level") })`
    return `// In the model: \`${range ? "range: Schema.Array(Schema.Number)" : "level: Schema.Number"}\`.
Slider(h, {
  props: { ${props} },
  onEmit: {
    Moved: ({ value }) => Msg.Moved({ value${range ? ": typeof value === \"number\" ? [value] : value" : ": typeof value === \"number\" ? value : value[0] ?? 0"} }),
    Committed: () => undefined
  },
  view: (slider) =>
    SliderRoot(h, slider)${range ? `.attr("aria-labelledby", "level-label")` : ""}.children(
      SliderHeader(h, slider).children(
        ${header}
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
