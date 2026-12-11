import { RadioGroup } from "effect/ui/kit"
import { RadioGroupIndicator, RadioGroupLabel, RadioGroupLegend, RadioGroupRadio, RadioGroupRoot } from "../../ui/radio-group.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// The group has no words of its own: its legend and every radio's text are
// the caller's.
export default {
  component: "radio-group",
  english: {},
  view: (h) =>
    h.div.children(
      RadioGroupLegend(h).attr("id", "fixture-legend").children("Lorem"),
      RadioGroup(h, {
        props: { value: "a", items: [{ value: "a" }, { value: "b" }] },
        onEmit: { Picked: () => noop },
        view: (group) =>
          RadioGroupRoot(h, group).attr("aria-labelledby", "fixture-legend").children(
            ...[["a", "Alpha"], ["b", "Beta"]].map(([value, text]) =>
              RadioGroupLabel(h).children(
                RadioGroupRadio(h, group, { value: value! }).children(RadioGroupIndicator(h, group, { value: value! })),
                text!
              )
            )
          )
      })
    )
} satisfies LabelFixture
