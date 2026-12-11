import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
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

const Message = UiSchema.TaggedEnum({ Updated: { value: Schema.Array(Schema.String) } })

// The ticked shifts live here, so a press on a checkbox or a chip ticks it.
const Preview = Html.component({
  name: "PlaygroundCheckboxGroupPreview",
  props: Schema.Struct({
    orientation: Schema.Literals(orientations),
    look: Schema.Literals(looks),
    disabled: Schema.Boolean,
    legend: Schema.String
  }),
  model: Schema.Struct({ shifts: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ shifts: ["late"] }),
  update: { Updated: (_, { value }) => ({ shifts: value }) },
  view: (h, model) =>
    h.div.class("grid gap-2.5").children(
      CheckboxGroupLegend(h).attr("id", "checkbox-group-playground-legend").children(h.props.legend),
      CheckboxGroup(h, {
        key: "checkbox-group-playground",
        props: { value: model.shifts, disabled: h.props.disabled },
        onEmit: { Updated: ({ value }) => Message.Updated({ value }) },
        view: (group) =>
          CheckboxGroupRoot(h, group, { orientation: h.props.orientation })
            .attr("aria-labelledby", "checkbox-group-playground-legend")
            .children(
              ...shifts.map((shift) =>
                Checkbox(h, {
                  key: `checkbox-group-playground-${shift.value}`,
                  props: { value: shift.value },
                  view: (checkbox) =>
                    h.props.look === "chip"
                      ? CheckboxGroupChip(h, checkbox).children(shift.label)
                      : CheckboxGroupItem(h).children(CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)), shift.label)
                })
              )
            )
      })
    )
})

export default playground({
  name: "checkbox-group",
  controls: [
    { kind: "choice", name: "orientation", label: "Orientation", options: orientations, initial: "vertical" },
    { kind: "choice", name: "look", label: "Look", options: looks, initial: "checkbox" },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "legend", label: "Legend", initial: "Shifts I can cover" }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "checkbox-group-playground-preview",
      props: {
        orientation: orientations.find((each) => each === values.text("orientation")) ?? "vertical",
        look: looks.find((each) => each === values.text("look")) ?? "checkbox",
        disabled: values.on("disabled"),
        legend: values.text("legend")
      }
    }),
  code: (values) => {
    const root = options({ orientation: values.text("orientation") }, { orientation: "vertical" })
    const props = `{ value: model.shifts${values.on("disabled") ? ", disabled: true" : ""} }`
    const item = values.text("look") === "chip"
      ? "CheckboxGroupChip(h, checkbox).children(shift.label)"
      : "CheckboxGroupItem(h).children(CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)), shift.label)"
    return `const shifts = [
  { value: "early", label: "Early" },
  { value: "late", label: "Late" },
  { value: "night", label: "Night" }
]

h.div.class("grid gap-2.5").children(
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
