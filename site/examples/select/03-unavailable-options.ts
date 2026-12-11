import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Select } from "effect/ui/kit"
import {
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPopup,
  SelectPositioner,
  SelectTrigger,
  SelectValue
} from "#ui/select"

export const meta = { title: "Options that can't be picked", about: "An item with `disabled: true` is dimmed and skipped by the keyboard. Say why in its label, so the reason isn't left to the dimming." }

const plans = [
  { value: "starter", label: "Starter" },
  { value: "team", label: "Team" },
  { value: "enterprise", label: "Enterprise (talk to sales)", disabled: true }
]

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean }, Picked: { value: Schema.NullOr(Schema.String) } })

const Demo = Html.component({
  name: "ExampleSelectUnavailable",
  model: Schema.Struct({ open: Schema.Boolean, value: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: false, value: "team" }),
  update: {
    Opened: ($, { open }) => $.evolve({ open }),
    Picked: ($, { value }) => $.evolve({ value })
  },
  view: (h, model) =>
    Select(h, {
      props: { open: model.open, items: plans, value: model.value },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Picked: ({ value }) => Message.Picked({ value: typeof value === "string" ? value : null }),
        Settled: () => undefined
      },
      view: (select) =>
        h.div.children(
          SelectLabel(h, select).children("Plan"),
          SelectTrigger(h, select).children(SelectValue(h, select), SelectIcon(h, select)),
          SelectPositioner(h, select).children(
            SelectPopup(h, select).children(
              ...plans.map(({ label, value }) =>
                SelectItem(h, select, { value }).children(
                  SelectItemText(h, select).children(label),
                  SelectItemIndicator(h, select, { value })
                )
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "select-unavailable" })
