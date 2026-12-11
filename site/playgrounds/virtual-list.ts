import { VirtualList } from "effect/ui/kit"
import { VirtualListItem, VirtualListItems, VirtualListViewport } from "#ui/virtual-list"
import { playground } from "../playground.ts"

const counts = ["100", "10000", "1000000"] as const
const heights = ["32", "36", "48"] as const

export default playground({
  name: "virtual-list",
  controls: [
    { kind: "choice", name: "count", label: "Items", options: counts, initial: "10000" },
    { kind: "choice", name: "itemSize", label: "Row height", options: heights, initial: "36" },
    { kind: "text", name: "label", label: "Label", initial: "Patients" }
  ],
  render: (h, values) => {
    const count = Number(counts.find((each) => each === values.text("count")) ?? "10000")
    const itemSize = Number(heights.find((each) => each === values.text("itemSize")) ?? "36")
    return VirtualList(h, {
      key: "playground-virtual-list",
      props: { count, itemSize, measure: false, initialCount: 12 },
      view: (virtualList) =>
        VirtualListViewport(h, virtualList, { label: values.text("label"), class: "h-64 w-sm max-w-full" }).children(
          VirtualListItems(h, virtualList).children(
            virtualList.items.map((index) =>
              VirtualListItem(h, virtualList, { index, key: `patient-${index}`, class: "min-h-0" })
                .style({ height: `${itemSize}px` })
                .children(
                  h.span.class("w-20 font-mono text-muted-foreground").children(`#${String(index + 1).padStart(7, "0")}`),
                  h.span.class("flex-1").children(`Bed ${(index % 24) + 1}, Ward ${(index % 9) + 1}`)
                )
            )
          )
        )
    })
  },
  code: (values) =>
    `VirtualList(h, {
  key: "patients",
  // Every row is exactly \`itemSize\` tall, so nothing needs measuring.
  props: { count: ${Number(values.text("count")).toLocaleString("en-GB").replaceAll(",", "_")}, itemSize: ${values.text("itemSize")}, measure: false },
  view: (virtualList) =>
    VirtualListViewport(h, virtualList, { label: ${JSON.stringify(values.text("label"))} }).children(
      VirtualListItems(h, virtualList).children(
        virtualList.items.map((index) => {
          const patient = patients[index]
          return patient === undefined
            ? ""
            : VirtualListItem(h, virtualList, { index, key: patient.id, class: "min-h-0" })
              .style({ height: "${values.text("itemSize")}px" })
              .children(patient.name)
        })
      )
    )
})`
})
