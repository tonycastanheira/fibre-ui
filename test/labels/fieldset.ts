import { Fieldset } from "effect/ui/kit"
import { FieldsetDescription, FieldsetLegend, FieldsetRoot } from "../../ui/fieldset.ts"
import type { LabelFixture } from "./fixture.ts"

// No text of its own: every word comes from the caller.
export default {
  component: "fieldset",
  english: {},
  view: (h) =>
    Fieldset(h, {
      view: (fieldset) =>
        FieldsetRoot(h, fieldset, { variant: "card" }).children(
          FieldsetLegend(h, fieldset).children("Morada"),
          FieldsetDescription(h).children("Para onde enviamos a fatura."),
          h.input.attr("aria-label", "Rua")
        )
    })
} satisfies LabelFixture
