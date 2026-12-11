import { CtaBand } from "../../ui/cta-band.ts"
import type { LabelFixture } from "./fixture.ts"

/** No text of its own: the heading, sentence and actions are the caller's. */
export default {
  component: "cta-band",
  english: {},
  view: (h) => CtaBand(h, { id: "fixture", title: "Comece hoje", description: "Grátis por 30 dias.", actions: h.a.attr("href", "#").children("Começar") })
} satisfies LabelFixture
