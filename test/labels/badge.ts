import { Badge, BadgeDot, BadgeRemove } from "../../ui/badge.ts"
import type { LabelFixture } from "./fixture.ts"

// The badge has no text of its own: its words and the remove button's name are the caller's.
export default {
  component: "badge",
  english: {},
  view: (h) => Badge(h, { variant: "success" }).children(BadgeDot(h), "Pago", BadgeRemove(h, { label: "Remover pago" }))
} satisfies LabelFixture
