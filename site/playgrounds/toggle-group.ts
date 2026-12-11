import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToggleGroup } from "effect/ui/kit"
import { ToggleGroupItem, ToggleGroupRoot, type ToggleGroupSize, type ToggleGroupVariant } from "#ui/toggle-group"
import { options, playground } from "../playground.ts"

const variants: ReadonlyArray<ToggleGroupVariant> = ["default", "outline"]
const sizes: ReadonlyArray<ToggleGroupSize> = ["sm", "default", "lg"]
const orientations = ["horizontal", "vertical"] as const
const items = [{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]

const Message = UiSchema.TaggedEnum({ Picked: { value: Schema.Array(Schema.String) } })

// The preview keeps its own pressed values, so pressing an item works as the
// code says. Changing Multiple starts it again from its first value.
const Demo = Html.component({
  name: "PlaygroundToggleGroup",
  props: Schema.Struct({
    variant: Schema.Literals(["default", "outline"]),
    size: Schema.Literals(["sm", "default", "lg"]),
    orientation: Schema.Literals(orientations),
    multiple: Schema.Boolean,
    disabled: Schema.Boolean
  }),
  model: Schema.Struct({ views: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: ($) => ({ views: $.props.multiple ? ["day", "week"] : ["week"] }),
  update: { Picked: (_, { value }) => ({ views: value }) },
  view: (h, model) => {
    const look = { variant: h.props.variant, size: h.props.size }
    return ToggleGroup(h, {
      key: "playground-toggle-group-preview",
      props: {
        value: model.views,
        items: items.map(({ value }) => ({ value })),
        multiple: h.props.multiple,
        disabled: h.props.disabled,
        orientation: h.props.orientation
      },
      onEmit: ({ value }) => Message.Picked({ value }),
      view: (group) =>
        ToggleGroupRoot(h, group, look).attr("aria-label", "Calendar view").children(
          items.map((item) => ToggleGroupItem(h, group, { ...look, value: item.value, class: "px-3" }).children(item.label))
        )
    })
  }
})

export default playground({
  name: "toggle-group",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "outline" },
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "choice", name: "orientation", label: "Orientation", options: orientations, initial: "horizontal" },
    { kind: "toggle", name: "multiple", label: "Multiple", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false }
  ],
  render: (h, values) =>
    Demo(h, {
      key: `playground-toggle-group-${values.on("multiple")}`,
      props: {
        variant: variants.find((each) => each === values.text("variant")) ?? "default",
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        orientation: orientations.find((each) => each === values.text("orientation")) ?? "horizontal",
        multiple: values.on("multiple"),
        disabled: values.on("disabled")
      }
    }),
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
    const itemsLine = `const items = [${items.map((item) => `{ value: "${item.value}", label: "${item.label}" }`).join(", ")}]\n`
    return `${itemsLine}${lookLine}ToggleGroup(h, {
  props: ${props},
  onEmit: ({ value }) => Msg.ViewsPicked({ value }),
  view: (group) =>
    ToggleGroupRoot(h, group${rootLook}).attr("aria-label", "Calendar view").children(
      items.map((item) => ToggleGroupItem(h, group, { ${itemLook}value: item.value, class: "px-3" }).children(item.label))
    )
})`
  }
})
