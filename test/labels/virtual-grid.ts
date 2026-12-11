import { VirtualGrid } from "effect/ui/kit"
import {
  VirtualGridBody,
  VirtualGridCell,
  VirtualGridHeader,
  VirtualGridHeaderCell,
  VirtualGridRow,
  VirtualGridTable,
  VirtualGridViewport
} from "../../ui/virtual-grid.ts"
import type { LabelFixture } from "./fixture.ts"

// Its one piece of text comes through `label`, whose English default is
// "Scrolling table"; it has no `labels` option.
export default {
  component: "virtual-grid",
  english: { label: "Scrolling table" },
  view: (h, labels) =>
    VirtualGrid(h, {
      key: "fixture",
      props: {
        rows: { count: 10, size: 32, initialCount: 3, firstPosition: 2 },
        columns: { count: 3, size: 96, initialCount: 3 }
      },
      view: (virtualGrid) =>
        VirtualGridViewport(h, virtualGrid, { label: labels.label }).children(
          VirtualGridTable(h, virtualGrid).attr("aria-label", "Notas").children(
            VirtualGridHeader(h).children(
              virtualGrid.columns.map((column) => VirtualGridHeaderCell(h, virtualGrid, { index: column }).children(`C${column}`))
            ),
            VirtualGridBody(h, virtualGrid).children(
              virtualGrid.rows.map((row) =>
                VirtualGridRow(h, virtualGrid, { index: row }).children(
                  virtualGrid.columns.map((column) => VirtualGridCell(h, virtualGrid, { index: column }).children(`${row}:${column}`))
                )
              )
            )
          )
        )
    })
} satisfies LabelFixture
