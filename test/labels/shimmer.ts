import { Shimmer } from "../../ui/shimmer.ts"
import type { LabelFixture } from "./fixture.ts"

// No words of its own: it shows only the caller's `text`.
export default {
  component: "shimmer",
  english: {},
  view: (h) => Shimmer(h, { text: "A pensar…" })
} satisfies LabelFixture
