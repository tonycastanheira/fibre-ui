import { RelativeTime } from "../../ui/relative-time.ts"
import type { LabelFixture } from "./fixture.ts"

// No labels: `Intl.RelativeTimeFormat` and `Intl.DateTimeFormat` supply every word in `locale`.
export default {
  component: "relative-time",
  english: {},
  view: (h) =>
    RelativeTime(h, { date: new Date("2026-06-12T12:00:00Z"), now: new Date("2026-06-15T12:00:00Z"), locale: "pt-BR" })
} satisfies LabelFixture
