import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Select } from "effect/ui/kit"
import {
  SelectIcon,
  SelectItem,
  SelectItemCheckbox,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPopup,
  SelectPositioner,
  type SelectSize,
  SelectTrigger,
  SelectValue
} from "#ui/select"
import { options, playground } from "../playground.ts"

const sizes: ReadonlyArray<SelectSize> = ["sm", "default", "lg"]

const wards = [
  { value: "cardiology", label: "Cardiology" },
  { value: "maternity", label: "Maternity" },
  { value: "oncology", label: "Oncology" },
  { value: "respiratory", label: "Respiratory" }
]

const Message = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Picked: { values: Schema.Array(Schema.String) }
})

const Demo = Html.component({
  name: "PlaygroundSelect",
  props: Schema.Struct({
    size: Schema.Literals(["sm", "default", "lg"]),
    multiple: Schema.Boolean,
    placeholder: Schema.String,
    readOnly: Schema.Boolean,
    disabled: Schema.Boolean
  }),
  model: Schema.Struct({ open: Schema.Boolean, values: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: false, values: [] }),
  update: {
    Opened: ($, { open }) => $.evolve({ open }),
    Picked: ($, { values }) => $.evolve({ values })
  },
  view: (h, model) =>
    Select(h, {
      props: {
        open: model.open,
        items: wards,
        value: h.props.multiple ? model.values : model.values[0] ?? null,
        multiple: h.props.multiple,
        placeholder: h.props.placeholder,
        readOnly: h.props.readOnly,
        disabled: h.props.disabled
      },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Picked: ({ value }) => Message.Picked({ values: value === null ? [] : typeof value === "string" ? [value] : value }),
        Settled: () => undefined
      },
      view: (select) =>
        h.div.children(
          SelectLabel(h, select).children("Ward"),
          SelectTrigger(h, select, { size: h.props.size }).children(SelectValue(h, select), SelectIcon(h, select)),
          SelectPositioner(h, select).children(
            SelectPopup(h, select, { size: h.props.size }).children(
              ...wards.map(({ label, value }) =>
                SelectItem(h, select, { value }).children(
                  h.props.multiple ? SelectItemCheckbox(h) : null,
                  SelectItemText(h, select).children(label),
                  h.props.multiple ? null : SelectItemIndicator(h, select, { value })
                )
              )
            )
          )
        )
    })
})

export default playground({
  name: "select",
  controls: [
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "toggle", name: "multiple", label: "Multiple", initial: false },
    { kind: "toggle", name: "readOnly", label: "Read-only", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "placeholder", label: "Placeholder", initial: "Choose a ward" }
  ],
  render: (h, values) =>
    Demo(h, {
      key: "playground-select",
      props: {
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        multiple: values.on("multiple"),
        placeholder: values.text("placeholder"),
        readOnly: values.on("readOnly"),
        disabled: values.on("disabled")
      }
    }),
  code: (values) => {
    const multiple = values.on("multiple")
    const props = options({
      multiple,
      placeholder: values.text("placeholder"),
      readOnly: values.on("readOnly"),
      disabled: values.on("disabled")
    }, { placeholder: "" })
    const size = options({ size: values.text("size") }, { size: "default" })
    const sized = size === "" ? "" : `, ${size}`
    const item = multiple
      ? `SelectItemCheckbox(h),
              SelectItemText(h, select).children(label)`
      : `SelectItemText(h, select).children(label),
              SelectItemIndicator(h, select, { value })`
    return `Select(h, {
  props: { open: model.open, items: wards, value: model.${multiple ? "wards" : "ward"}${props === "" ? "" : `, ${props.slice(2, -2)}`} },
  onEmit: {
    RequestedOpen: () => Msg.Opened({ open: true }),
    RequestedClose: () => Msg.Opened({ open: false }),
    Picked: ({ value }) => Msg.Picked({ value }),
    Settled: () => undefined
  },
  view: (select) =>
    h.div.children(
      SelectLabel(h, select).children("Ward"),
      SelectTrigger(h, select${sized}).children(SelectValue(h, select), SelectIcon(h, select)),
      SelectPositioner(h, select).children(
        SelectPopup(h, select${sized}).children(
          ...wards.map(({ label, value }) =>
            SelectItem(h, select, { value }).children(
              ${item}
            )
          )
        )
      )
    )
})`
  }
})
