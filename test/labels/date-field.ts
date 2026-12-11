import { DateField } from "effect/ui/kit"
import { DateFieldInput, dateFieldLabels } from "../../ui/date-field.ts"
import { type LabelFixture, noop } from "./fixture.ts"

export default {
  component: "date-field",
  english: dateFieldLabels,
  view: (h, labels) =>
    DateField(h, {
      key: "fixture",
      props: { value: null, locale: "pt-BR" },
      onEmit: { Committed: () => noop },
      view: (dateField) => DateFieldInput(h, dateField, { element: h.input.attr("aria-label", "Nascimento"), labels })
    })
} satisfies LabelFixture
