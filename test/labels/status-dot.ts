import { StatusDot } from "../../ui/status-dot.ts"
import type { LabelFixture } from "./fixture.ts"

// No words of its own: the status's word comes from the caller.
export default {
  component: "status-dot",
  english: {},
  view: (h) => StatusDot(h, { tone: "online", label: "Em linha", pulse: true })
} satisfies LabelFixture
