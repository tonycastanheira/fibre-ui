import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu } from "effect/ui/kit"
import type { ButtonSize, ButtonVariant } from "#ui/button"
import { MenuChevron, MenuItem, MenuPopup, MenuPositioner, MenuSeparator, MenuShortcut, MenuTrigger } from "#ui/menu"
import { options, playground } from "../playground.ts"

const variants = ["outline", "default", "secondary", "ghost"] as const satisfies ReadonlyArray<ButtonVariant>
const sizes = ["sm", "default", "lg"] as const satisfies ReadonlyArray<ButtonSize>

const items = [
  { value: "rename", label: "Rename" },
  { value: "duplicate", label: "Duplicate" },
  { value: "archive", label: "Archive" },
  { value: "delete", label: "Delete" }
] as const

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const Preview = Html.component({
  name: "PlaygroundMenuPreview",
  props: Schema.Struct({
    variant: Schema.Literals(variants),
    size: Schema.Literals(sizes),
    openOnHover: Schema.Boolean,
    disabled: Schema.Boolean,
    label: Schema.String
  }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  update: { Opened: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Menu(h, {
      key: "playground-menu",
      props: { open: model.open && !h.props.disabled, items, sideOffset: 6 },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Picked: () => undefined,
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined
      },
      view: (menu) =>
        h.div.children(
          MenuTrigger(h, menu, {
            variant: h.props.variant,
            size: h.props.size,
            openOnHover: h.props.openOnHover,
            disabled: h.props.disabled
          }).children(h.props.label, MenuChevron(h)),
          MenuPositioner(h, menu).children(
            MenuPopup(h, menu).children(
              MenuItem(h, menu, { value: "rename" }).children("Rename", MenuShortcut(h).children("F2")),
              MenuItem(h, menu, { value: "duplicate" }).children("Duplicate", MenuShortcut(h).children("⌘D")),
              MenuItem(h, menu, { value: "archive" }).children("Archive"),
              MenuSeparator(h, menu),
              MenuItem(h, menu, { value: "delete", variant: "destructive" }).children("Delete")
            )
          )
        )
    })
})

export default playground({
  name: "menu",
  controls: [
    { kind: "choice", name: "variant", label: "Trigger variant", options: variants, initial: "outline" },
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "toggle", name: "openOnHover", label: "Open on hover", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "label", label: "Label", initial: "Actions" }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "playground-menu-preview",
      props: {
        variant: variants.find((each) => each === values.text("variant")) ?? "outline",
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        openOnHover: values.on("openOnHover"),
        disabled: values.on("disabled"),
        label: values.text("label")
      }
    }),
  code: (values) => {
    const trigger = options(
      { variant: values.text("variant"), size: values.text("size"), openOnHover: values.on("openOnHover"), disabled: values.on("disabled") },
      { variant: "outline", size: "default" }
    )
    return `Menu(h, {
  props: { open: model.open, items, sideOffset: 6 },
  onEmit: {
    RequestedOpen: () => Msg.Opened({ open: true }),
    RequestedClose: () => Msg.Opened({ open: false }),
    Picked: ({ value }) => Msg.Picked({ value }),
    Highlighted: () => undefined,
    RequestedQuery: () => undefined,
    Settled: () => undefined
  },
  view: (menu) =>
    h.div.children(
      MenuTrigger(h, menu${trigger === "" ? "" : `, ${trigger}`}).children(${JSON.stringify(values.text("label"))}, MenuChevron(h)),
      MenuPositioner(h, menu).children(
        MenuPopup(h, menu).children(
          MenuItem(h, menu, { value: "rename" }).children("Rename", MenuShortcut(h).children("F2")),
          MenuItem(h, menu, { value: "duplicate" }).children("Duplicate", MenuShortcut(h).children("⌘D")),
          MenuItem(h, menu, { value: "archive" }).children("Archive"),
          MenuSeparator(h, menu),
          MenuItem(h, menu, { value: "delete", variant: "destructive" }).children("Delete")
        )
      )
    )
})`
  }
})
