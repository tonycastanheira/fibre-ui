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

export const meta = { title: "Columns of different widths", about: "`sizes` on the columns axis gives each column its own width in place of one `size`, for named fields." }

const columns = [
  { name: "Bed", width: 64 },
  { name: "Ward", width: 96 },
  { name: "Status", width: 112 },
  { name: "Admitted", width: 112 },
  { name: "Notes", width: 280 }
] as const

const statuses = ["Occupied", "Free", "Cleaning"] as const

const cellAt = (row: number, column: number): string =>
  column === 0 ? String((row % 24) + 1)
    : column === 1 ? `Ward ${Math.floor(row / 24) + 1}`
    : column === 2 ? statuses[row % 3] ?? ""
    : column === 3 ? `${(row % 28) + 1} Nov`
    : row % 3 === 0 ? "Needs a pressure-relief mattress" : ""

export default <Msg>(h: Html.H<Msg>) =>
  VirtualGrid(h, {
    key: "virtual-grid-columns-of-different-widths",
    props: {
      rows: { count: 2_400, size: 32, initialCount: 10, firstPosition: 2, setSize: 2_401 },
      columns: { count: columns.length, size: 96, sizes: columns.map((column) => column.width) }
    },
    view: (virtualGrid) =>
      VirtualGridViewport(h, virtualGrid, { label: "Beds", class: "h-72 max-w-xl" }).children(
        VirtualGridTable(h, virtualGrid).attr("aria-label", "Beds").children(
          VirtualGridHeader(h).children(
            virtualGrid.columns.map((column) => VirtualGridHeaderCell(h, virtualGrid, { index: column }).children(columns[column]?.name ?? ""))
          ),
          VirtualGridBody(h, virtualGrid).children(
            virtualGrid.rows.map((row) =>
              VirtualGridRow(h, virtualGrid, { index: row }).children(
                virtualGrid.columns.map((column) => VirtualGridCell(h, virtualGrid, { index: column }).children(cellAt(row, column)))
              )
            )
          )
        )
      )
  })
