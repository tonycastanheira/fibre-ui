import { RadioGroup } from "effect/ui/kit"
import { RadioGroupIndicator, RadioGroupLabel, RadioGroupLegend, RadioGroupRadio, RadioGroupRoot } from "#ui/radio-group"
import { options, playground } from "../playground.ts"

const orientations = ["vertical", "horizontal"] as const
const sizes = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" }
] as const

export default playground({
  name: "radio-group",
  controls: [
    { kind: "choice", name: "orientation", label: "Orientation", options: orientations, initial: "vertical" },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "toggle", name: "readOnly", label: "Read-only", initial: false },
    { kind: "toggle", name: "invalid", label: "Invalid", initial: false },
    { kind: "text", name: "legend", label: "Legend", initial: "Dressing size" }
  ],
  render: (h, values) =>
    h.div.class("grid gap-2.5").children(
      RadioGroupLegend(h).attr("id", "radio-group-playground-legend").children(values.text("legend")),
      RadioGroup(h, {
        key: "radio-group-playground",
        props: {
          value: "medium",
          items: sizes.map(({ value }) => ({ value })),
          disabled: values.on("disabled"),
          readOnly: values.on("readOnly"),
          invalid: values.on("invalid")
        },
        view: (group) =>
          RadioGroupRoot(h, group, { orientation: orientations.find((each) => each === values.text("orientation")) ?? "vertical" })
            .attr("aria-labelledby", "radio-group-playground-legend")
            .children(
              ...sizes.map((size) =>
                RadioGroupLabel(h).children(
                  RadioGroupRadio(h, group, { value: size.value }).children(RadioGroupIndicator(h, group, { value: size.value })),
                  size.label
                )
              )
            )
      })
    ),
  code: (values) => {
    const root = options({ orientation: values.text("orientation") }, { orientation: "vertical" })
    const flags = options({ disabled: values.on("disabled"), readOnly: values.on("readOnly"), invalid: values.on("invalid") })
    return `h.div.class("grid gap-2.5").children(
  RadioGroupLegend(h).attr("id", "size-legend").children(${JSON.stringify(values.text("legend"))}),
  RadioGroup(h, {
    props: { value: model.size, items: sizes.map(({ value }) => ({ value }))${flags === "" ? "" : `, ${flags.slice(2, -2)}`} },
    onEmit: { Picked: ({ value }) => Msg.PickedSize({ value }) },
    view: (group) =>
      RadioGroupRoot(h, group${root === "" ? "" : `, ${root}`}).attr("aria-labelledby", "size-legend").children(
        ...sizes.map((size) =>
          RadioGroupLabel(h).children(
            RadioGroupRadio(h, group, { value: size.value }).children(RadioGroupIndicator(h, group, { value: size.value })),
            size.label
          )
        )
      )
  })
)`
  }
})
