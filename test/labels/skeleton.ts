import { Skeleton } from "../../ui/skeleton.ts"
import type { LabelFixture } from "./fixture.ts"

// No words of its own: it is a shape, hidden from screen readers.
export default {
  component: "skeleton",
  english: {},
  view: (h) => Skeleton(h, { shape: "text" })
} satisfies LabelFixture
