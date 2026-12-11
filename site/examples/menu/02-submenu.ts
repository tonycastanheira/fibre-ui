import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu } from "effect/ui/kit"
import { MenuChevron, MenuItem, MenuPopup, MenuPositioner, MenuSubTrigger, MenuTrigger } from "#ui/menu"

export const meta = { title: "With a submenu", about: "A second `Menu` drawn inside the popup, with `parentItem`, opens from a `MenuSubTrigger`." }

const folders = [{ value: "inbox", label: "Inbox" }, { value: "invoices", label: "Invoices" }, { value: "archive", label: "Archive" }]

const Message = UiSchema.TaggedEnum({ Opened: { menu: Schema.Literals(["root", "move"]), open: Schema.Boolean } })

const ignore = { Picked: () => undefined, Highlighted: () => undefined, RequestedQuery: () => undefined, Settled: () => undefined }

const Demo = Html.component({
  name: "ExampleMenuSubmenu",
  model: Schema.Struct({ root: Schema.Boolean, move: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ root: false, move: false }),
  update: { Opened: ($, { menu, open }) => ({ ...$.model, [menu]: open }) },
  view: (h, model) =>
    Menu(h, {
      key: "example-menu-submenu",
      props: { open: model.root, sideOffset: 6, items: [{ value: "copy", label: "Copy link" }, { value: "move", label: "Move to" }] },
      onEmit: { ...ignore, RequestedOpen: () => Message.Opened({ menu: "root", open: true }), RequestedClose: () => Message.Opened({ menu: "root", open: false }) },
      view: (menu) =>
        h.div.children(
          MenuTrigger(h, menu).children("Document", MenuChevron(h)),
          MenuPositioner(h, menu).children(
            MenuPopup(h, menu).children(
              MenuItem(h, menu, { value: "copy" }).children("Copy link"),
              Menu(h, {
                key: "example-menu-submenu-move",
                props: { open: model.move, items: folders, parentItem: "move" },
                onEmit: { ...ignore, RequestedOpen: () => Message.Opened({ menu: "move", open: true }), RequestedClose: () => Message.Opened({ menu: "move", open: false }) },
                view: (submenu) =>
                  h.div.children(
                    MenuSubTrigger(h, menu, submenu, { value: "move" }).children("Move to"),
                    MenuPositioner(h, submenu).children(
                      MenuPopup(h, submenu).children(...folders.map((folder) => MenuItem(h, submenu, { value: folder.value }).children(folder.label)))
                    )
                  )
              })
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "menu-submenu" })
