import { Checkbox, CheckboxGroup } from "effect/ui/kit"
import { CheckboxIndicator, CheckboxRoot } from "../../ui/checkbox.ts"
import { CheckboxGroupChip, CheckboxGroupItem, CheckboxGroupLegend, CheckboxGroupRoot } from "../../ui/checkbox-group.ts"
import { type LabelFixture, noop } from "./fixture.ts"

/** No text of its own: the legend and every row's words are the caller's. */
export default {
  component: "checkbox-group",
  english: {},
  view: (h) =>
    CheckboxGroup(h, {
      key: "fixture",
      props: { value: ["a"] },
      onEmit: { Updated: () => noop },
      view: (group) =>
        h.div.children(
          CheckboxGroupLegend(h).attr("id", "fixture-legend").children("Turnos"),
          CheckboxGroupRoot(h, group).attr("aria-labelledby", "fixture-legend").children(
            Checkbox(h, {
              key: "a",
              props: { value: "a" },
              view: (checkbox) => CheckboxGroupItem(h).children(CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)), "Manhã")
            }),
            Checkbox(h, { key: "b", props: { value: "b" }, view: (checkbox) => CheckboxGroupChip(h, checkbox).children("Noite") })
          )
        )
    })
} satisfies LabelFixture
