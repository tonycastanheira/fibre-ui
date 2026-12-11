import { ColorPicker } from "../../ui/color-picker.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// Its one fixed piece of text is an option of its own.
const english = { customLabel: "Custom colour" }

export default {
  component: "color-picker",
  english,
  view: (h, labels: typeof english) =>
    ColorPicker(h, {
      label: "Cor",
      value: "#7c3aed",
      swatches: [{ value: "#7c3aed", name: "Violeta" }, { value: "#16a34a", name: "Verde" }],
      onPick: () => noop,
      ...labels
    })
} satisfies LabelFixture
