import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu, Menubar } from "effect/ui/kit"
import { MenuItem, MenuPopup, MenuPositioner } from "#ui/menu"
import { MenubarRoot, MenubarTrigger } from "#ui/menubar"

export const meta = { title: "Vertical, in a side panel", about: "With `orientation: \"vertical\"` the bar is a column; open its menus beside it with `side: \"inline-end\"`." }

const menus = [
  { name: "Insert", items: [{ value: "table", label: "Table" }, { value: "image", label: "Image" }, { value: "chart", label: "Chart" }] },
  { name: "Format", items: [{ value: "heading", label: "Heading" }, { value: "quote", label: "Quote" }] },
  { name: "Tools", items: [{ value: "spelling", label: "Spelling" }, { value: "word-count", label: "Word count" }] }
]

const Message = UiSchema.TaggedEnum({ Opened: { menu: Schema.String }, Closed: { menu: Schema.String } })

const Demo = Html.component({ name: "ExampleMenubarVertical", model: Schema.Struct({ open: Schema.NullOr(Schema.String) }), message: Message }).make({
  init: () => ({ open: null }),
  update: {
    Opened: (_, { menu }) => ({ open: menu }),
    Closed: ($, { menu }) => ($.model.open === menu ? { open: null } : $.model)
  },
  view: (h, model) =>
    Menubar(h, {
      key: "example-menubar-vertical",
      props: { orientation: "vertical" },
      view: (menubar) =>
        MenubarRoot(h, menubar, { label: "Document tools" }).children(
          ...menus.map(({ items, name }) =>
            Menu(h, {
              key: name,
              props: { open: model.open === name, items, side: "inline-end", align: "start", sideOffset: 6 },
              onEmit: {
                RequestedOpen: () => Message.Opened({ menu: name }),
                RequestedClose: () => Message.Closed({ menu: name }),
                Picked: () => undefined,
                Highlighted: () => undefined,
                RequestedQuery: () => undefined,
                Settled: () => undefined
              },
              view: (menu) =>
                h.div.class("grid").children(
                  MenubarTrigger(h, menu).children(name),
                  MenuPositioner(h, menu).children(
                    MenuPopup(h, menu).children(...items.map((item) => MenuItem(h, menu, { value: item.value }).children(item.label)))
                  )
                )
            })
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "menubar-vertical" })
