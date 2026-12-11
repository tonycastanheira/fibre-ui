import type { Html } from "effect/ui/html"
import { VirtualGrid } from "effect/ui/kit"
import {
  VirtualGridBody,
  VirtualGridCell,
  VirtualGridHeader,
  VirtualGridHeaderCell,
  VirtualGridRow,
  VirtualGridTable,
  VirtualGridViewport
} from "#ui/virtual-grid"

export const meta = { title: "A dense sheet of figures", about: "Short rows and narrow columns fit more on screen. Right-align figures with `text-end` on each cell, header included." }

const hours = Array.from({ length: 24 }, (_, hour) => `${String(hour).padStart(2, "0")}:00`)

export default <Msg>(h: Html.H<Msg>) =>
  VirtualGrid(h, {
    key: "virtual-grid-compact-figures",
    props: {
      rows: { count: 365, size: 26, initialCount: 12, firstPosition: 2, setSize: 366 },
      columns: { count: hours.length, size: 64, initialCount: 8 }
    },
    view: (virtualGrid) =>
      VirtualGridViewport(h, virtualGrid, { label: "Admissions by hour, each day of the year", class: "h-64 max-w-xl" }).children(
        VirtualGridTable(h, virtualGrid, { class: "text-xs" }).attr("aria-label", "Admissions by hour").children(
          VirtualGridHeader(h, { class: "h-7" }).children(
            virtualGrid.columns.map((column) => VirtualGridHeaderCell(h, virtualGrid, { index: column, class: "px-2 text-end" }).children(hours[column] ?? ""))
          ),
          VirtualGridBody(h, virtualGrid).children(
            virtualGrid.rows.map((row) =>
              VirtualGridRow(h, virtualGrid, { index: row }).children(
                virtualGrid.columns.map((column) =>
                  VirtualGridCell(h, virtualGrid, { index: column, class: "px-2 text-end" }).children(String((row * 7 + column * 3) % 13))
                )
              )
            )
          )
        )
      )
  })
