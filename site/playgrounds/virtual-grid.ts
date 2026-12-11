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
import { playground } from "../playground.ts"

const rowCounts = ["100", "10000", "100000"] as const
const columnCounts = ["10", "100", "1000"] as const
const rowSizes = ["28", "32", "40"] as const

export default playground({
  name: "virtual-grid",
  controls: [
    { kind: "choice", name: "rows", label: "Rows", options: rowCounts, initial: "10000" },
    { kind: "choice", name: "columns", label: "Columns", options: columnCounts, initial: "100" },
    { kind: "choice", name: "rowSize", label: "Row height", options: rowSizes, initial: "32" },
    { kind: "toggle", name: "header", label: "Header row", initial: true }
  ],
  render: (h, values) => {
    const rows = Number(rowCounts.find((each) => each === values.text("rows")) ?? "10000")
    const columns = Number(columnCounts.find((each) => each === values.text("columns")) ?? "100")
    const header = values.on("header")
    return VirtualGrid(h, {
      key: "playground-virtual-grid",
      props: {
        rows: { count: rows, size: Number(values.text("rowSize")), initialCount: 10, ...(header ? { firstPosition: 2, setSize: rows + 1 } : {}) },
        columns: { count: columns, size: 88, initialCount: 6 }
      },
      view: (virtualGrid) =>
        VirtualGridViewport(h, virtualGrid, { label: "Readings", class: "h-64 w-lg max-w-full" }).children(
          VirtualGridTable(h, virtualGrid).attr("aria-label", "Readings").children(
            header
              ? VirtualGridHeader(h).children(
                virtualGrid.columns.map((column) => VirtualGridHeaderCell(h, virtualGrid, { index: column }).children(`Day ${column + 1}`))
              )
              : "",
            VirtualGridBody(h, virtualGrid).children(
              virtualGrid.rows.map((row) =>
                VirtualGridRow(h, virtualGrid, { index: row }).children(
                  virtualGrid.columns.map((column) =>
                    VirtualGridCell(h, virtualGrid, { index: column }).children(String(((row + 1) * (column + 7)) % 1000))
                  )
                )
              )
            )
          )
        )
    })
  },
  code: (values) => {
    const rows = Number(values.text("rows")).toLocaleString("en-GB").replaceAll(",", "_")
    const header = values.on("header")
    return `VirtualGrid(h, {
  key: "readings",
  props: {
    rows: { count: ${rows}, size: ${values.text("rowSize")}${header ? ", firstPosition: 2" : ""} },
    columns: { count: ${Number(values.text("columns")).toLocaleString("en-GB").replaceAll(",", "_")}, size: 88 }
  },
  view: (virtualGrid) =>
    VirtualGridViewport(h, virtualGrid, { label: "Readings" }).children(
      VirtualGridTable(h, virtualGrid).attr("aria-label", "Readings").children(${header ? `
        VirtualGridHeader(h).children(
          virtualGrid.columns.map((column) => VirtualGridHeaderCell(h, virtualGrid, { index: column }).children(\`Day \${column + 1}\`))
        ),` : ""}
        VirtualGridBody(h, virtualGrid).children(
          virtualGrid.rows.map((row) =>
            VirtualGridRow(h, virtualGrid, { index: row }).children(
              virtualGrid.columns.map((column) => VirtualGridCell(h, virtualGrid, { index: column }).children(valueAt(row, column)))
            )
          )
        )
      )
    )
})`
  }
})
