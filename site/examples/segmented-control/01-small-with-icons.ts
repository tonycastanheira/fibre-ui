import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { LayoutGrid, List } from "lucide"
import { Icon } from "#ui/icon"
import { SegmentedControl } from "#ui/segmented-control"

export const meta = { title: "Small, with icons", about: "`size: \"sm\"` fits a toolbar. Each segment keeps its words beside the icon." }

const Message = UiSchema.TaggedEnum({ Picked: { value: Schema.String } })

const Demo = Html.component({ name: "ExampleSegmentedControlSmall", model: Schema.Struct({ layout: Schema.String }), message: Message }).make({
  init: () => ({ layout: "grid" }),
  update: { Picked: (_, { value }) => ({ layout: value }) },
  view: (h, model) =>
    h.div.class("flex w-full max-w-md items-center justify-between gap-3 rounded-lg border px-3 py-2 text-[13px]").children(
      h.span.class("font-medium").children("Invoices"),
      SegmentedControl(h, {
        key: "segmented-control-layout",
        label: "Layout",
        size: "sm",
        value: model.layout,
        items: [
          { value: "list", label: "List", icon: Icon(h, { icon: List }) },
          { value: "grid", label: "Grid", icon: Icon(h, { icon: LayoutGrid }) }
        ],
        onPick: (value) => Message.Picked({ value })
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "segmented-control-small" })
