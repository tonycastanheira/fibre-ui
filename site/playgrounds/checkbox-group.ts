import { Checkbox, CheckboxGroup } from "effect/ui/kit"
import { CheckboxIndicator, CheckboxRoot } from "#ui/checkbox"
import { CheckboxGroupChip, CheckboxGroupItem, CheckboxGroupLegend, CheckboxGroupRoot } from "#ui/checkbox-group"
import { options, playground } from "../playground.ts"

const orientations = ["vertical", "horizontal"] as const
const looks = ["checkbox", "chip"] as const
const shifts = [
  { value: "early", label: "Early" },
  { value: "late", label: "Late" },
  { value: "night", label: "Night" }
] as const

export default playground({
  name: "checkbox-group",
  controls: [
    { kind: "choice", name: "orientation", label: "Orientation", options: orientations, initial: "vertical" },
    { kind: "choice", name: "look", label: "Look", options: looks, initial: "checkbox" },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "legend", label: "Legend", initial: "Shifts I can cover" }
  ],
  render: (h, values) =>
    h.div.class("grid gap-2.5").children(
      CheckboxGroupLegend(h).attr("id", "checkbox-group-playground-legend").children(values.text("legend")),
      CheckboxGroup(h, {
        key: "checkbox-group-playground",
        props: { value: ["late"], disabled: values.on("disabled") },
        view: (group) =>
          CheckboxGroupRoot(h, group, { orientation: orientations.find((each) => each === values.text("orientation")) ?? "vertical" })
            .attr("aria-labelledby", "checkbox-group-playground-legend")
            .children(
              ...shifts.map((shift) =>
                Checkbox(h, {
                  key: `checkbox-group-playground-${shift.value}`,
                  props: { value: shift.value },
                  view: (checkbox) =>
                    values.text("look") === "chip"
                      ? CheckboxGroupChip(h, checkbox).children(shift.label)
                      : CheckboxGroupItem(h).children(CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)), shift.label)
                })
              )
            )
      })
    ),
  code: (values) => {
    const root = options({ orientation: values.text("orientation") }, { orientation: "vertical" })
    const props = `{ value: model.shifts${values.on("disabled") ? ", disabled: true" : ""} }`
    const item = values.text("look") === "chip"
      ? "CheckboxGroupChip(h, checkbox).children(shift.label)"
      : "CheckboxGroupItem(h).children(CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)), shift.label)"
    return `h.div.class("grid gap-2.5").children(
  CheckboxGroupLegend(h).attr("id", "shifts-legend").children(${JSON.stringify(values.text("legend"))}),
  CheckboxGroup(h, {
    props: ${props},
    onEmit: { Updated: ({ value }) => Msg.UpdatedShifts({ value }) },
    view: (group) =>
      CheckboxGroupRoot(h, group${root === "" ? "" : `, ${root}`}).attr("aria-labelledby", "shifts-legend").children(
        ...shifts.map((shift) =>
          Checkbox(h, {
            key: shift.value,
            props: { value: shift.value },
            view: (checkbox) => ${item}
          })
        )
      )
  })
)`
  }
})
