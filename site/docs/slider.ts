import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Setting a value where the rough position matters more than the exact number, such as volume or brightness.",
    "A range with a low and a high end, such as a price filter, with two thumbs.",
    "A value people adjust and watch take effect, such as a zoom level."
  ],
  whenNotToUse: [
    { text: "An exact number people know, such as a quantity or an age.", instead: "number-field" },
    { text: "A few named choices, such as Small, Medium and Large.", instead: "segmented-control" },
    { text: "A score out of five.", instead: "rating" },
    { text: "Showing a measurement people can't change.", instead: "meter" }
  ],
  usage: `
import { Slider } from "effect/ui/kit"
import {
  SliderControl,
  SliderHeader,
  SliderIndicator,
  SliderLabel,
  SliderRoot,
  SliderThumb,
  SliderTrack,
  SliderValue
} from "#ui/slider"

// In the model: \`volume: Schema.Number\`.
// In the messages: \`VolumeMoved: { value: Schema.Number }\`.
// \`Moved\` carries a number for one thumb and an array for several.
Slider(h, {
  props: { value: model.volume, min: 0, max: 100, step: 1 },
  onEmit: {
    Moved: ({ value }) => Msg.VolumeMoved({ value: typeof value === "number" ? value : value[0] ?? 0 }),
    Committed: () => undefined
  },
  view: (slider) =>
    SliderRoot(h, slider).children(
      SliderHeader(h, slider).children(
        SliderLabel(h).attr("for", "volume").children("Volume"),
        SliderValue(h, slider).children(\`\${model.volume}%\`)
      ),
      SliderControl(h, slider).children(
        SliderTrack(h, slider).children(
          SliderIndicator(h, slider),
          SliderThumb(h, slider, { input: h.input.attrs({ id: "volume", name: "volume" }) })
        )
      )
    )
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to each thumb in turn." },
    { keys: ["ArrowRight"], action: "Adds one `step`. `ArrowUp` does the same. In a right-to-left horizontal slider, `ArrowLeft` adds instead." },
    { keys: ["ArrowLeft"], action: "Takes away one `step`. `ArrowDown` does the same. In a right-to-left horizontal slider, `ArrowRight` takes away instead." },
    { keys: ["PageUp"], action: "Adds `largeStep`, 10 by default. `Shift` with `ArrowRight` or `ArrowUp` does the same." },
    { keys: ["PageDown"], action: "Takes away `largeStep`. `Shift` with `ArrowLeft` or `ArrowDown` does the same." },
    { keys: ["Home"], action: "Goes to `min`, or as low as the thumb below allows." },
    { keys: ["End"], action: "Goes to `max`, or as high as the thumb above allows." }
  ],
  accessibility: [
    "Each thumb holds a visually hidden native `<input type=\"range\">`, which takes focus and keys and is what a screen reader reads: \"Volume, slider, 40\". The root is a `group`.",
    "Name each thumb's input: a `SliderLabel` with `for` pointing at its `id`, an `aria-label`, or a `Field` with `field.control(h.input)`. In a range, give each thumb its own name, such as \"Lowest price\" and \"Highest price\".",
    "The slider reads out the bare number. If it has a unit or a word, such as £20 or Loud, chain an `aria-valuetext` on the input.",
    "`SliderValue` is an `<output>` with `aria-live=\"off\"`, so the value isn't read twice as it changes.",
    "A thumb with keyboard focus shows a 2px outline around it. A thumb grabbed with the pointer takes focus without the outline until a key is pressed.",
    "The thumb is a circle in the page's background colour with a brand border on a track that fills with the brand colour up to it, so the position reads by shape as well as colour."
  ],
  motion: "The thumb's halo fades in over 150ms on hover and while dragging. The thumb and the fill follow the pointer or the key at once, with no transition. With `prefers-reduced-motion: reduce`, `fibre-ui/tailwind.css` makes the halo instant.",
  responsive: "It fills its container's width, and is at least 160px wide. The area that takes presses is 20px tall and the thumb 16px across. A press anywhere on that area moves the nearest thumb there, and `touch-action: none` stops a drag scrolling the page. That target is small for a finger: on touch screens, give it room above and below. A vertical slider is 180px tall.",
  aiNotes: [
    "`value` is required and lives in your model: a number for one thumb, an array for a range. Update it from `Moved`.",
    "`Moved` and `Committed` carry a number or an array. Narrow it before storing, as in the usage.",
    "Handle both events in `onEmit`. Use `Committed`, which fires when a drag ends and after each key, for anything slow, such as saving.",
    "`SliderThumb` needs `input`. Give the input a `name` to submit it in a form, and a name for screen readers.",
    "In a range, pass `index` to every `SliderThumb`, from 0.",
    "`SliderLabel` is a plain `<label>`: point its `for` at the thumb input's `id`. For a range, use `aria-labelledby` on the root and an `aria-label` on each thumb instead."
  ],
  related: ["number-field", "segmented-control", "rating", "meter", "field"],
  options: {
    SliderThumb: {
      input: "The `<input>` builder the thumb draws its hidden range input on, such as `h.input.attrs({ id, name })` or `field.control(h.input)`. Name it here. Required.",
      index: "Which value of an array `value` the thumb shows, from 0. Required for a range."
    }
  }
} satisfies Doc
