import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu } from "effect/ui/kit"
import { MenuChevron, MenuEmpty, MenuInput, MenuItem, MenuList, MenuPopup, MenuPositioner, MenuTrigger } from "#ui/menu"

export const meta = { title: "With a filter", about: "A `MenuInput` filters a long list by the `query` prop; `MenuEmpty` shows when nothing matches." }

const wards = ["Cardiology", "Emergency", "Maternity", "Neurology", "Oncology", "Orthopaedics", "Paediatrics", "Radiology"]
  .map((label) => ({ value: label.toLowerCase(), label }))

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean }, Typed: { query: Schema.String } })

const Demo = Html.component({
  name: "ExampleMenuFilter",
  model: Schema.Struct({ open: Schema.Boolean, query: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, query: "" }),
  update: {
    Opened: ($, { open }) => ({ ...$.model, open }),
    Typed: ($, { query }) => ({ ...$.model, query })
  },
  view: (h, model) =>
    Menu(h, {
      key: "example-menu-filter",
      props: { open: model.open, items: wards, query: model.query, autoHighlight: true, sideOffset: 6 },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        RequestedQuery: ({ query }) => Message.Typed({ query }),
        Picked: () => undefined,
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (menu) =>
        h.div.children(
          MenuTrigger(h, menu).children("Assign to ward", MenuChevron(h)),
          MenuPositioner(h, menu).children(
            MenuPopup(h, menu).children(
              MenuInput(h, menu, { placeholder: "Filter wards" }),
              MenuList(h, menu).children(...wards.map((ward) => MenuItem(h, menu, { value: ward.value }).children(ward.label))),
              MenuEmpty(h, menu)?.children("No ward matches")
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "menu-filter" })
