import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu, Menubar } from "effect/ui/kit"
import { MenuCheckboxItem, MenuItem, MenuPopup, MenuPositioner, MenuSeparator, MenuShortcut } from "#ui/menu"
import { MenubarRoot, MenubarTrigger } from "#ui/menubar"

export const meta = { title: "Shortcuts and settings", about: "Menus in a bar take every item a `Menu` does: `MenuShortcut` for keys, `MenuCheckboxItem` for settings." }

const Message = UiSchema.TaggedEnum({ Opened: { menu: Schema.String }, Closed: { menu: Schema.String }, Picked: { value: Schema.String, checked: Schema.optional(Schema.Boolean) } })

const ignore = { Highlighted: () => undefined, RequestedQuery: () => undefined, Settled: () => undefined }

const Demo = Html.component({
  name: "ExampleMenubarShortcuts",
  model: Schema.Struct({ open: Schema.NullOr(Schema.String), wrap: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: null, wrap: true }),
  update: {
    Opened: ($, { menu }) => ({ ...$.model, open: menu }),
    Closed: ($, { menu }) => ($.model.open === menu ? { ...$.model, open: null } : $.model),
    Picked: ($, { checked, value }) => (value === "wrap" ? { ...$.model, wrap: checked === true } : $.model)
  },
  view: (h, model) => {
    const events = (menu: string) => ({
      ...ignore,
      RequestedOpen: () => Message.Opened({ menu }),
      RequestedClose: () => Message.Closed({ menu }),
      Picked: ({ checked, value }: { readonly value: string; readonly checked?: boolean | undefined }) => Message.Picked({ value, checked })
    })
    return Menubar(h, {
      key: "example-menubar-shortcuts",
      view: (menubar) =>
        MenubarRoot(h, menubar, { label: "Notes" }).children(
          Menu(h, {
            key: "edit",
            props: { open: model.open === "edit", sideOffset: 6, items: [{ value: "undo", label: "Undo" }, { value: "redo", label: "Redo" }, { value: "find", label: "Find" }] },
            onEmit: events("edit"),
            view: (menu) =>
              h.div.children(
                MenubarTrigger(h, menu).children("Edit"),
                MenuPositioner(h, menu).children(
                  MenuPopup(h, menu).children(
                    MenuItem(h, menu, { value: "undo" }).children("Undo", MenuShortcut(h).children("⌘Z")),
                    MenuItem(h, menu, { value: "redo" }).children("Redo", MenuShortcut(h).children("⇧⌘Z")),
                    MenuSeparator(h, menu),
                    MenuItem(h, menu, { value: "find" }).children("Find", MenuShortcut(h).children("⌘F"))
                  )
                )
              )
          }),
          Menu(h, {
            key: "view",
            props: { open: model.open === "view", sideOffset: 6, items: [{ value: "wrap", label: "Wrap lines", checked: model.wrap }] },
            onEmit: events("view"),
            view: (menu) =>
              h.div.children(
                MenubarTrigger(h, menu).children("View"),
                MenuPositioner(h, menu).children(MenuPopup(h, menu).children(MenuCheckboxItem(h, menu, { value: "wrap" }).children("Wrap lines")))
              )
          })
        )
    })
  }
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "menubar-shortcuts" })
