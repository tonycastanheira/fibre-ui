import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Select } from "effect/ui/kit"
import {
  SelectGroup,
  SelectGroupLabel,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPopup,
  SelectPositioner,
  SelectSeparator,
  SelectTrigger,
  SelectValue
} from "#ui/select"

export const meta = { title: "Grouped options", about: "Options under headings, here by site. `items` stays one flat list in the order drawn; each `SelectGroup` names the group it draws." }

const sites = [
  { group: "North site", wards: [{ value: "n-cardiology", label: "Cardiology" }, { value: "n-renal", label: "Renal" }] },
  { group: "South site", wards: [{ value: "s-maternity", label: "Maternity" }, { value: "s-neonatal", label: "Neonatal" }] }
]

const items = sites.flatMap((site) => site.wards)

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean }, Picked: { value: Schema.NullOr(Schema.String) } })

const Demo = Html.component({
  name: "ExampleSelectGroups",
  model: Schema.Struct({ open: Schema.Boolean, value: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: false, value: null }),
  update: {
    Opened: ($, { open }) => $.evolve({ open }),
    Picked: ($, { value }) => $.evolve({ value })
  },
  view: (h, model) =>
    Select(h, {
      props: { open: model.open, items, value: model.value, placeholder: "Choose a ward" },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Picked: ({ value }) => Message.Picked({ value: typeof value === "string" ? value : null }),
        Settled: () => undefined
      },
      view: (select) =>
        h.div.children(
          SelectLabel(h, select).children("Ward"),
          SelectTrigger(h, select).children(SelectValue(h, select), SelectIcon(h, select)),
          SelectPositioner(h, select).children(
            SelectPopup(h, select).children(
              ...sites.flatMap((site, index) => [
                index === 0 ? null : SelectSeparator(h, select, { key: `separator-${site.group}` }),
                SelectGroup(h, select, { group: site.group }).children(
                  SelectGroupLabel(h, select, { group: site.group }).children(site.group),
                  ...site.wards.map(({ label, value }) =>
                    SelectItem(h, select, { value }).children(
                      SelectItemText(h, select).children(label),
                      SelectItemIndicator(h, select, { value })
                    )
                  )
                )
              ])
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "select-groups" })
