import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu } from "effect/ui/kit"
import {
  MenuCheckboxItem,
  MenuChevron,
  MenuGroup,
  MenuLabel,
  MenuPopup,
  MenuPositioner,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger
} from "#ui/menu"

export const meta = { title: "Settings in a menu", about: "`MenuCheckboxItem` turns a setting on or off; a `MenuRadioGroup` picks one of several. Both keep the menu open." }

const sorts = [{ value: "name", label: "Name" }, { value: "modified", label: "Last modified" }, { value: "size", label: "Size" }]

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean }, Picked: { value: Schema.String, checked: Schema.optional(Schema.Boolean) } })

const Demo = Html.component({
  name: "ExampleMenuSettings",
  model: Schema.Struct({ open: Schema.Boolean, hidden: Schema.Boolean, sort: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, hidden: false, sort: "modified" }),
  update: {
    Opened: ($, { open }) => ({ ...$.model, open }),
    Picked: ($, { checked, value }) => value === "hidden" ? { ...$.model, hidden: checked === true } : { ...$.model, sort: value }
  },
  view: (h, model) =>
    Menu(h, {
      key: "example-menu-settings",
      props: {
        open: model.open,
        sideOffset: 6,
        items: [{ value: "hidden", label: "Show hidden files", checked: model.hidden }, ...sorts.map((sort) => ({ ...sort, checked: sort.value === model.sort }))]
      },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Picked: ({ checked, value }) => Message.Picked({ value, checked }),
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined
      },
      view: (menu) =>
        h.div.children(
          MenuTrigger(h, menu).children("View", MenuChevron(h)),
          MenuPositioner(h, menu).children(
            MenuPopup(h, menu).children(
              MenuCheckboxItem(h, menu, { value: "hidden" }).children("Show hidden files"),
              MenuSeparator(h, menu),
              MenuGroup(h, menu, { group: "sort" }).children(
                MenuLabel(h, menu, { group: "sort" }).children("Sort by"),
                MenuRadioGroup(h, menu).children(
                  ...sorts.map((sort) => MenuRadioItem(h, menu, { value: sort.value }).children(sort.label))
                )
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "menu-settings" })
