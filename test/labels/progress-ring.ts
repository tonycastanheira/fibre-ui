import { ProgressRing } from "../../ui/progress-ring.ts"
import type { LabelFixture } from "./fixture.ts"

// The ring has no words of its own: its name is the caller's, and its value
// a percentage written for `locale`.
export default {
  component: "progress-ring",
  english: {},
  view: (h) => ProgressRing(h, { label: "Lorem", value: 72, locale: "pt-BR" })
} satisfies LabelFixture
