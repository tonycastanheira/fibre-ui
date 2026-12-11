import { TimeField, TimeOfDay } from "effect/ui/kit"
import { TimeFieldInput } from "../../ui/time-field.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// It has no words of its own. The time and its pattern, the placeholder,
// follow the kit's `locale` prop.
export default {
  component: "time-field",
  english: {},
  view: (h) =>
    TimeField(h, {
      key: "fixture",
      props: { value: TimeOfDay.make("09:30"), locale: "pt-BR" },
      onEmit: { Committed: () => noop },
      view: (timeField) => TimeFieldInput(h, timeField, { element: h.input.attr("aria-label", "Início") })
    })
} satisfies LabelFixture
