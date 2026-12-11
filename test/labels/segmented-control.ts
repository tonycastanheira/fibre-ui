import { SegmentedControl } from "../../ui/segmented-control.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// No words of its own: the group's name and every segment come from the caller.
export default {
  component: "segmented-control",
  english: {},
  view: (h) =>
    SegmentedControl(h, {
      label: "View",
      value: "grid",
      items: [{ value: "grid", label: "Grid" }, { value: "rows", label: "Rows" }],
      onPick: () => noop
    })
} satisfies LabelFixture
