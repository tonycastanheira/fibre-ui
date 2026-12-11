import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { SegmentedControl } from "#ui/segmented-control"

export const meta = { title: "Small, with icons", about: "`size: \"sm\"` fits a toolbar. Each segment keeps its words beside the icon." }

const icon = <M>(h: Html.H<M>, d: string) =>
  h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
    h.path.attrs({ d, fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round" })
  )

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
          { value: "list", label: "List", icon: icon(h, "M5.5 4h8M5.5 8h8M5.5 12h8M2.5 4h.01M2.5 8h.01M2.5 12h.01") },
          { value: "grid", label: "Grid", icon: icon(h, "M2.5 2.5h4v4h-4zM9.5 2.5h4v4h-4zM2.5 9.5h4v4h-4zM9.5 9.5h4v4h-4z") }
        ],
        onPick: (value) => Message.Picked({ value })
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "segmented-control-small" })
