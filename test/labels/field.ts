import { Field } from "effect/ui/kit"
import { FieldContent, FieldDescription, FieldError, FieldLabel, FieldLegend, FieldRoot } from "../../ui/field.ts"
import type { LabelFixture } from "./fixture.ts"

// No text of its own: every word comes from the caller.
export default {
  component: "field",
  english: {},
  view: (h) =>
    Field(h, {
      key: "labels-field",
      props: { invalid: true, described: true },
      view: (field) =>
        FieldRoot(h, field).children(
          FieldContent(h).children(
            FieldLabel(h, field).children("Nome"),
            FieldLegend(h, field).children("Grupo"),
            FieldDescription(h, field).children("Como aparece para a equipa.")
          ),
          field.control(h.input),
          FieldError(h, field)?.children("Indique um nome.")
        )
    })
} satisfies LabelFixture
