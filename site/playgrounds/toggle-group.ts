import { ToggleGroup } from "effect/ui/kit"
import { ToggleGroupItem, ToggleGroupRoot, type ToggleGroupSize, type ToggleGroupVariant } from "#ui/toggle-group"
import { options, playground } from "../playground.ts"

const variants: ReadonlyArray<ToggleGroupVariant> = ["default", "outline"]
const sizes: ReadonlyArray<ToggleGroupSize> = ["sm", "default", "lg"]
const orientations = ["horizontal", "vertical"] as const
const items = [{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]

export default playground({
  name: "toggle-group",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "outline" },
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "choice", name: "orientation", label: "Orientation", options: orientations, initial: "horizontal" },
    { kind: "toggle", name: "multiple", label: "Multiple", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false }
  ],
  render: (h, values) => {
    const look = {
      variant: variants.find((each) => each === values.text("variant")) ?? "default",
      size: sizes.find((each) => each === values.text("size")) ?? "default"
    }
    return ToggleGroup(h, {
      key: "playground-toggle-group-preview",
      props: {
        value: values.on("multiple") ? ["day", "week"] : ["week"],
        items: items.map(({ value }) => ({ value })),
        multiple: values.on("multiple"),
        disabled: values.on("disabled"),
        orientation: orientations.find((each) => each === values.text("orientation")) ?? "horizontal"
      },
      view: (group) =>
        ToggleGroupRoot(h, group, look).attr("aria-label", "Calendar view").children(
          items.map((item) => ToggleGroupItem(h, group, { ...look, value: item.value, class: "px-3" }).children(item.label))
        )
    })
  },
  code: (values) => {
    const look = options({ variant: values.text("variant"), size: values.text("size") }, { variant: "default", size: "default" })
    const props = options(
      {
        value: "__value__",
        items: "__items__",
        multiple: values.on("multiple"),
        disabled: values.on("disabled"),
        orientation: values.text("orientation")
      },
      { orientation: "horizontal" }
    ).replace("\"__value__\"", "model.views").replace("\"__items__\"", "items")
    const lookLine = look === "" ? "" : `const look = ${look} as const\n`
    const rootLook = look === "" ? "" : ", look"
    const itemLook = look === "" ? "" : "...look, "
    return `${lookLine}ToggleGroup(h, {
  props: ${props},
  onEmit: ({ value }) => Msg.ViewsPicked({ value }),
  view: (group) =>
    ToggleGroupRoot(h, group${rootLook}).attr("aria-label", "Calendar view").children(
      items.map((item) => ToggleGroupItem(h, group, { ${itemLook}value: item.value }).children(item.label))
    )
})`
  }
})
