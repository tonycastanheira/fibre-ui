import { DateRangePicker, dateRangePickerLabels } from "../../ui/date-range-picker.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// Drawn open, with a range applied, so the presets, the fields and the
// footer all show. The presets are the defaults, named from the labels.
export default {
  component: "date-range-picker",
  english: dateRangePickerLabels,
  view: (h, labels) =>
    DateRangePicker(h, {
      id: "fixture",
      label: "Lorem",
      value: { start: new Date(2026, 10, 1), end: new Date(2026, 10, 30) },
      onChange: () => noop,
      now: new Date(2026, 10, 15),
      locale: "en-GB",
      labels,
      defaultOpen: true
    })
} satisfies LabelFixture
