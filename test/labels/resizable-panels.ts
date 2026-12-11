import { ResizablePanels } from "../../ui/resizable-panels.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// No words of its own: the bar's name and both panels come from the caller.
export default {
  component: "resizable-panels",
  english: {},
  view: (h) =>
    ResizablePanels(h, {
      key: "fixture",
      label: "Resize the outline",
      size: 30,
      onResize: () => noop,
      first: h.p.children("Outline"),
      second: h.p.children("Lesson")
    })
} satisfies LabelFixture
