import { StatsBand } from "../../ui/stats-band.ts"
import type { LabelFixture } from "./fixture.ts"

// No words of its own: every number and what it counts come from the caller, already written for the reader.
export default {
  component: "stats-band",
  english: {},
  view: (h) => StatsBand(h, { stats: [{ value: "10 mil", label: "equipas" }, { value: "99,99%", label: "disponível" }] })
} satisfies LabelFixture
