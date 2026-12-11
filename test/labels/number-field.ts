import { NumberField } from "effect/ui/kit"
import {
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  numberFieldLabels,
  NumberFieldRoot,
  NumberFieldSteppers
} from "../../ui/number-field.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// The number is written by the kit for its `locale` prop.
export default {
  component: "number-field",
  english: numberFieldLabels,
  view: (h, labels) =>
    h.div.children(
      NumberField(h, {
        key: "default",
        props: { value: 1234.5, locale: "pt-BR" },
        onEmit: { Updated: () => noop, Committed: () => undefined },
        view: (numberField) =>
          NumberFieldRoot(h, numberField).children(
            NumberFieldGroup(h, numberField).children(
              NumberFieldDecrement(h, numberField, { labels }),
              NumberFieldInput(h, numberField, { element: h.input.attr("aria-label", "Lorem") }),
              NumberFieldIncrement(h, numberField, { labels })
            )
          )
      }),
      NumberField(h, {
        key: "stacked",
        props: { value: 2 },
        onEmit: { Updated: () => noop, Committed: () => undefined },
        view: (numberField) =>
          NumberFieldRoot(h, numberField).children(
            NumberFieldGroup(h, numberField, { variant: "stacked" }).children(
              NumberFieldInput(h, numberField, { element: h.input.attr("aria-label", "Ipsum") }),
              NumberFieldSteppers(h, numberField, { labels })
            )
          )
      })
    )
} satisfies LabelFixture
