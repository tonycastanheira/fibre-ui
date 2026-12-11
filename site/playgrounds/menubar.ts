import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu, Menubar } from "effect/ui/kit"
import { MenuItem, MenuPopup, MenuPositioner } from "#ui/menu"
import { MenubarRoot, MenubarTrigger } from "#ui/menubar"
import { options, playground } from "../playground.ts"

const orientations = ["horizontal", "vertical"] as const

const menus = [
  { name: "File", items: [{ value: "new", label: "New file" }, { value: "open", label: "Open…" }, { value: "save", label: "Save" }] },
  { name: "Edit", items: [{ value: "undo", label: "Undo" }, { value: "redo", label: "Redo" }, { value: "find", label: "Find" }] },
  { name: "View", items: [{ value: "zoom-in", label: "Zoom in" }, { value: "zoom-out", label: "Zoom out" }] }
] as const

const Message = UiSchema.TaggedEnum({ Opened: { menu: Schema.String }, Closed: { menu: Schema.String } })

const Preview = Html.component({
  name: "PlaygroundMenubarPreview",
  props: Schema.Struct({ orientation: Schema.Literals(orientations), disabled: Schema.Boolean, editDisabled: Schema.Boolean, label: Schema.String }),
  model: Schema.Struct({ open: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: null }),
  update: {
    Opened: (_, { menu }) => ({ open: menu }),
    Closed: ($, { menu }) => ($.model.open === menu ? { open: null } : $.model)
  },
  view: (h, model) =>
    Menubar(h, {
      key: "playground-menubar",
      props: { orientation: h.props.orientation, disabled: h.props.disabled },
      view: (menubar) =>
        MenubarRoot(h, menubar, { label: h.props.label }).children(
          ...menus.map(({ items, name }) =>
            Menu(h, {
              key: `playground-menubar-${name}`,
              props: { open: model.open === name, items, sideOffset: 6, side: h.props.orientation === "vertical" ? "inline-end" : "bottom" },
              onEmit: {
                RequestedOpen: () => Message.Opened({ menu: name }),
                RequestedClose: () => Message.Closed({ menu: name }),
                Picked: () => undefined,
                Highlighted: () => undefined,
                RequestedQuery: () => undefined,
                Settled: () => undefined
              },
              view: (menu) =>
                h.div.children(
                  MenubarTrigger(h, menu, { disabled: name === "Edit" && h.props.editDisabled }).children(name),
                  MenuPositioner(h, menu).children(
                    MenuPopup(h, menu).children(...items.map((item) => MenuItem(h, menu, { value: item.value }).children(item.label)))
                  )
                )
            })
          )
        )
    })
})

export default playground({
  name: "menubar",
  controls: [
    { kind: "choice", name: "orientation", label: "Orientation", options: orientations, initial: "horizontal" },
    { kind: "toggle", name: "editDisabled", label: "Edit menu disabled", initial: false },
    { kind: "toggle", name: "disabled", label: "Whole bar disabled", initial: false },
    { kind: "text", name: "label", label: "Bar name", initial: "Editor" }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "playground-menubar-preview",
      props: {
        orientation: orientations.find((each) => each === values.text("orientation")) ?? "horizontal",
        disabled: values.on("disabled"),
        editDisabled: values.on("editDisabled"),
        label: values.text("label")
      }
    }),
  code: (values) => {
    const vertical = values.text("orientation") === "vertical"
    const bar = options({ orientation: values.text("orientation"), disabled: values.on("disabled") }, { orientation: "horizontal" })
    const menuProps = `{ open: model.open === name, items${vertical ? `, side: "inline-end"` : ""} }`
    const trigger = values.on("editDisabled") ? `MenubarTrigger(h, menu, { disabled: name === "Edit" })` : "MenubarTrigger(h, menu)"
    return `Menubar(h, {
  props: ${bar === "" ? "{}" : bar},
  view: (menubar) =>
    MenubarRoot(h, menubar, { label: ${JSON.stringify(values.text("label"))} }).children(
      ...menus.map(({ name, items }) =>
        Menu(h, {
          key: name,
          props: ${menuProps},
          onEmit: {
            RequestedOpen: () => Msg.Opened({ menu: name }),
            RequestedClose: () => Msg.Closed({ menu: name }),
            Picked: ({ value }) => Msg.Picked({ menu: name, value }),
            Highlighted: () => undefined,
            RequestedQuery: () => undefined,
            Settled: () => undefined
          },
          view: (menu) =>
            h.div.children(
              ${trigger}.children(name),
              MenuPositioner(h, menu).children(
                MenuPopup(h, menu).children(...items.map((item) => MenuItem(h, menu, { value: item.value }).children(item.label)))
              )
            )
        })
      )
    )
})`
  }
})
