import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { VirtualGrid } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What the kit's `VirtualGrid` passes to its `view`. */
export type VirtualGridParts = Component.Headless.Parts<typeof VirtualGrid>

/**
 * The box that scrolls both ways: 320px tall and as wide as its container
 * unless `class` says otherwise, with a hairline border. The kit makes it a
 * Tab stop while its rows overflow, so the browser's scrolling keys work on
 * it; it is a named `region`, so that stop says what it is.
 */
export const VirtualGridViewport = <Msg>(
  h: Html.H<Msg>,
  virtualGrid: VirtualGridParts,
  options: {
    /** Names the box for a screen reader, such as "Sheet of 10,000 rows". "Scrolling table" when left out. */
    readonly label?: string | undefined
    readonly class?: string | undefined
  } = {}
) =>
  virtualGrid
    .viewport(h.div.class(cn(
      "h-80 w-full overflow-auto overscroll-contain rounded-md border bg-background focus-visible:-outline-offset-2",
      options.class
    )))
    .attrs({ role: "region", "aria-label": options.label ?? "Scrolling table" })

/**
 * The table, `role="table"`. The kit gives it `aria-rowcount`,
 * `aria-colcount` and the width of every column. Name it with `aria-label`.
 * Put an optional `VirtualGridHeader`, then the `VirtualGridBody`, inside.
 */
export const VirtualGridTable = <Msg>(
  h: Html.H<Msg>,
  virtualGrid: VirtualGridParts,
  options: { readonly class?: string | undefined } = {}
) => virtualGrid.grid(h.div.class(cn("min-w-full text-[13px] tabular-nums", options.class)))

/**
 * The header row, row 1 of the table, which stays at the top of the viewport
 * while the rows scroll under it. Pass `firstPosition: 2` on the kit's `rows`,
 * and fill it with a `VirtualGridHeaderCell` for each index in `virtualGrid.columns`.
 */
export const VirtualGridHeader = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div
    .class(cn("sticky top-0 z-10 flex h-9 bg-background shadow-[inset_0_-1px_0_var(--color-border)]", options.class))
    .attrs({ role: "row", "aria-rowindex": "1" })

const keyOf = (options: { readonly index: number; readonly key?: string | undefined }) => options.key ?? String(options.index)

/** A column header, `role="columnheader"`, as wide as its column. Its text is cut short with an ellipsis. */
export const VirtualGridHeaderCell = <Msg>(
  h: Html.H<Msg>,
  virtualGrid: VirtualGridParts,
  options: {
    /** The column's index, from `virtualGrid.columns`. */
    readonly index: number
    /** A stable key for the column, its index when left out. */
    readonly key?: string | undefined
    readonly class?: string | undefined
  }
) =>
  virtualGrid.cell({
    element: h.div
      .key(keyOf(options))
      .class(cn("content-center truncate px-3 text-start font-medium text-muted-foreground", options.class))
      .attr("role", "columnheader"),
    index: options.index
  })

/** The rows. The kit pads it for the rows left out. */
export const VirtualGridBody = <Msg>(
  h: Html.H<Msg>,
  virtualGrid: VirtualGridParts,
  options: { readonly class?: string | undefined } = {}
) => virtualGrid.body(h.div.class(cn(options.class)))

/**
 * One row, as tall as the kit's `rows.size`, with a rule under it and a light
 * wash on hover. Draw one for each index in `virtualGrid.rows`, in order.
 */
export const VirtualGridRow = <Msg>(
  h: Html.H<Msg>,
  virtualGrid: VirtualGridParts,
  options: {
    /** The row's index, from `virtualGrid.rows`. */
    readonly index: number
    /** A stable key for the row, such as the record's id; its index when left out. */
    readonly key?: string | undefined
    readonly class?: string | undefined
  }
) =>
  virtualGrid.row({
    element: h.div
      .key(keyOf(options))
      .class(cn("border-b transition-colors motion-reduce:transition-none hover:bg-muted/50", options.class)),
    index: options.index
  })

/**
 * One cell, as wide as the kit's `columns.size`. Its text is cut short with
 * an ellipsis. Draw one for each index in `virtualGrid.columns`, in order.
 */
export const VirtualGridCell = <Msg>(
  h: Html.H<Msg>,
  virtualGrid: VirtualGridParts,
  options: {
    /** The column's index, from `virtualGrid.columns`. */
    readonly index: number
    /** A stable key for the cell, its index when left out. */
    readonly key?: string | undefined
    readonly class?: string | undefined
  }
) =>
  virtualGrid.cell({
    element: h.div.key(keyOf(options)).class(cn("content-center truncate px-3", options.class)),
    index: options.index
  })
