import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** How dense a table is: `default`, or `sm` with 12px text and tighter cells. */
export type TableSize = "default" | "sm"

/** Which way a column is sorted, as `aria-sort` says it. */
export type TableSortDirection = "ascending" | "descending" | "none"

/**
 * The box around a table, which scrolls it sideways when it is wider than
 * the page, and down when you give it a `max-h-*` class. With a `label` it
 * becomes a named `region` and a Tab stop, so keyboard users can scroll it
 * and a screen reader says what they reached.
 */
export const TableContainer = <Msg>(
  h: Html.H<Msg>,
  options: {
    /**
     * Names the box, such as "Invoices", makes it a `region` and puts it in
     * the Tab order. Set it whenever the table can scroll and its cells hold
     * nothing focusable, or keyboard users can't reach the hidden part.
     */
    readonly label?: string | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const container = h.div.class(cn("relative w-full overflow-auto overscroll-x-contain focus-visible:-outline-offset-2", options.class))
  return options.label === undefined
    ? container
    : container.attrs({ role: "region", "aria-label": options.label, tabindex: "0" })
}

/**
 * The `<table>`. Its `size` reaches every header and cell inside it, so set
 * it here only.
 */
export const Table = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** `default` or `sm`, which has 12px text and tighter cells. `default` when left out. */
    readonly size?: TableSize | undefined
    /** Shades every other body row, to help the eye follow a wide row. */
    readonly striped?: boolean | undefined
    readonly class?: string | undefined
  } = {}
) =>
  h.table
    .class(cn(
      "group/table w-full caption-top border-collapse text-[13px] tabular-nums data-[size=sm]:text-xs",
      options.striped === true ? "[&>tbody>tr:nth-child(even)]:bg-muted/40" : "",
      options.class
    ))
    .attr("data-size", options.size ?? "default")

/**
 * The `<thead>`. With `sticky` it stays at the top of a `TableContainer`
 * that scrolls down.
 */
export const TableHeader = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Keeps the header in view while the rows scroll under it, on the page's background. Needs a `max-h-*` class on the container. */
    readonly sticky?: boolean | undefined
    readonly class?: string | undefined
  } = {}
) =>
  h.thead.class(cn(
    "[&>tr]:border-b [&>tr]:hover:bg-transparent",
    // A sticky header's own border scrolls away with the collapsed borders, so it draws its rule as a shadow.
    options.sticky === true ? "sticky top-0 z-10 bg-background shadow-[inset_0_-1px_0_var(--color-border)]" : "",
    options.class
  ))

/** The `<tbody>`. Its last row has no rule under it. */
export const TableBody = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.tbody.class(cn("[&>tr:last-child]:border-b-0", options.class))

/** The `<tfoot>`, for totals: a rule above it, a muted wash and medium weight. */
export const TableFooter = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.tfoot.class(cn("border-t bg-muted/50 font-medium [&>tr]:border-b-0 [&>tr]:hover:bg-transparent", options.class))

/**
 * A `<tr>`, with a rule under it and a light wash on hover. `selected` adds
 * the brand's wash and a brand bar at its start edge.
 */
export const TableRow = <Msg>(
  h: Html.H<Msg>,
  options: {
    /**
     * Marks the row as picked: a brand wash and a 2px brand bar at its
     * start. It is only visual, so also put a checked checkbox in the row.
     */
    readonly selected?: boolean | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const row = h.tr.class(cn(
    "border-b transition-colors motion-reduce:transition-none hover:bg-muted/50",
    options.selected === true
      ? "bg-brand-wash hover:bg-brand-wash [&>:first-child]:shadow-[inset_2px_0_0_var(--color-brand)] " +
        "rtl:[&>:first-child]:shadow-[inset_-2px_0_0_var(--color-brand)]"
      : "",
    options.class
  ))
  return options.selected === true ? row.attr("data-selected", "") : row
}

/**
 * A header cell, `<th>`. It is a column header unless `scope` says `row`.
 * Pass `sort` on a sortable column, so the order is announced.
 */
export const TableHead = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** `col` for a column header, `row` for a header at the start of a row. `col` when left out. */
    readonly scope?: "col" | "row" | undefined
    /** Sets `aria-sort` to say how the column is sorted. Match it to its `TableSortButton`'s `direction`. */
    readonly sort?: TableSortDirection | undefined
    readonly class?: string | undefined
  } = {}
) =>
  h.th
    .class(cn(
      "h-9 px-3 text-start align-middle font-medium whitespace-nowrap text-muted-foreground " +
        "group-data-[size=sm]/table:h-8 group-data-[size=sm]/table:px-2 [&:has([role=checkbox])]:w-0 [&:has([role=checkbox])]:pe-0",
      options.class
    ))
    .attrs({ scope: options.scope ?? "col", "aria-sort": options.sort })

/** A data cell, `<td>`. Its text doesn't wrap: add `whitespace-normal` for long text. */
export const TableCell = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.td.class(cn(
    "px-3 py-2.5 align-middle whitespace-nowrap group-data-[size=sm]/table:px-2 group-data-[size=sm]/table:py-1.5 " +
      "[&:has([role=checkbox])]:w-0 [&:has([role=checkbox])]:pe-0",
    options.class
  ))

/**
 * The table's `<caption>`: its name, read before the rows. It sits above the
 * table as a small label. Hide it with `sr-only` when a heading says the same.
 */
export const TableCaption = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.caption.class(cn(
    "px-3 py-2 text-start font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase",
    options.class
  ))

const arrows: Record<TableSortDirection, string> = {
  ascending: "M8 13V3M4 7l4-4 4 4",
  descending: "M8 3v10M4 9l4 4 4-4",
  none: "M5 6l3-3 3 3M5 10l3 3 3-3"
}

/**
 * A button for a column header that changes the sort. Put the column's name
 * in it; an arrow after the name shows the `direction`, and the sorted column's
 * name turns full strength. It doesn't sort: do that in `update`, and pass
 * the same direction to `sort` on its `TableHead`.
 */
export const TableSortButton = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The arrow: `ascending` up, `descending` down, `none` a faint up-and-down pair. `none` when left out. */
    readonly direction?: TableSortDirection | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const direction = options.direction ?? "none"
  return h.button
    .attrs({ type: "button", "data-direction": direction })
    .class(cn(
      "-mx-1.5 inline-flex h-7 cursor-pointer items-center gap-1 rounded-sm px-1.5 font-medium whitespace-nowrap " +
        "text-muted-foreground transition-colors motion-reduce:transition-none hover:bg-accent hover:text-accent-foreground " +
        "data-[direction=ascending]:text-foreground data-[direction=descending]:text-foreground",
      options.class
    ))
    .children(
      h.svg
        .class(cn("order-last size-3.5 shrink-0", direction === "none" ? "opacity-50" : ""))
        .attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" })
        .children(
          h.path.attrs({
            d: arrows[direction],
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "1.5",
            "stroke-linecap": "round",
            "stroke-linejoin": "round"
          })
        )
    )
}
