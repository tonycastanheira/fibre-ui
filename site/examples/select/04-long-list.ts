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
  SelectList,
  SelectPopup,
  SelectPositioner,
  SelectScrollDownArrow,
  SelectScrollUpArrow,
  SelectTrigger,
  SelectValue
} from "#ui/select"

export const meta = { title: "A long list", about: "When the options don't fit on screen, the list scrolls. Put the options in a `SelectList` and add the scroll arrows, which show only while there is more to see." }

const slots = Array.from({ length: 24 }, (_, hour) => {
  const time = `${String(hour).padStart(2, "0")}:00`
  return { value: time, label: time }
})

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean }, Picked: { value: Schema.NullOr(Schema.String) } })

const Demo = Html.component({
  name: "ExampleSelectLongList",
  model: Schema.Struct({ open: Schema.Boolean, value: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: false, value: "09:00" }),
  update: {
    Opened: ($, { open }) => $.evolve({ open }),
    Picked: ($, { value }) => $.evolve({ value })
  },
  view: (h, model) =>
    Select(h, {
      props: { open: model.open, items: slots, value: model.value },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Picked: ({ value }) => Message.Picked({ value: typeof value === "string" ? value : null }),
        Settled: () => undefined
      },
      view: (select) =>
        h.div.children(
          SelectLabel(h, select).children("Daily summary at"),
          SelectTrigger(h, select).children(SelectValue(h, select), SelectIcon(h, select)),
          SelectPositioner(h, select).children(
            SelectPopup(h, select).children(
              SelectScrollUpArrow(h, select),
              SelectList(h, select).children(
                ...slots.map(({ label, value }) =>
                  SelectItem(h, select, { value }).children(
                    SelectItemText(h, select).children(label),
                    SelectItemIndicator(h, select, { value })
                  )
                )
              ),
              SelectScrollDownArrow(h, select)
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "select-long-list" })
