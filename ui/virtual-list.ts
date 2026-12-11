import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { VirtualList } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What the kit's `VirtualList` passes to its `view`. */
export type VirtualListParts = Component.Headless.Parts<typeof VirtualList>

/**
 * The box that scrolls: 320px tall and as wide as its container unless
 * `class` says otherwise, with a hairline border. The kit makes it a Tab stop
 * while its content overflows, so it is a named `region`: pass `label` to
 * say what it holds.
 */
export const VirtualListViewport = <Msg>(
  h: Html.H<Msg>,
  virtualList: VirtualListParts,
  options: {
    /** Names the box for a screen reader, such as "Invoices". "Scrolling list" when left out. */
    readonly label?: string | undefined
    readonly class?: string | undefined
  } = {}
) =>
  virtualList
    .viewport(h.div.class(cn(
      "h-80 w-full overflow-auto overscroll-contain rounded-md border bg-background focus-visible:-outline-offset-2",
      options.class
    )))
    .attrs({ role: "region", "aria-label": options.label ?? "Scrolling list" })

/**
 * The list inside the viewport. The kit pads it for the rows left out, so
 * don't pad it yourself, and it carries the kit's mount, so don't add one.
 */
export const VirtualListItems = <Msg>(
  h: Html.H<Msg>,
  virtualList: VirtualListParts,
  options: { readonly class?: string | undefined } = {}
) => virtualList.list(h.div.class(cn("flex flex-col", options.class)))

/**
 * One row, at least 36px tall, with a hairline under it. Draw one for each
 * index in `virtualList.items`, keyed by the item's own id.
 */
export const VirtualListItem = <Msg>(
  h: Html.H<Msg>,
  virtualList: VirtualListParts,
  options: {
    /** The item's index in the whole list, from `virtualList.items`. */
    readonly index: number
    /** The item's own id, never its index, so a row keeps its state as the list scrolls. */
    readonly key: string
    readonly class?: string | undefined
  }
) =>
  virtualList.item({
    element: h.div.key(options.key).class(cn(
      "flex min-h-9 items-center gap-3 border-b px-3 py-1.5 text-[13px] last:border-b-0",
      options.class
    )),
    index: options.index
  })

/**
 * A `<table>` whose body is virtual. The kit gives it `aria-rowcount`; pass
 * `firstPosition: 2` and count the header row in `setSize`.
 */
export const VirtualListTable = <Msg>(
  h: Html.H<Msg>,
  virtualList: VirtualListParts,
  options: { readonly class?: string | undefined } = {}
) => virtualList.table(h.table.class(cn("w-full border-collapse text-[13px] tabular-nums", options.class)))

/** The table's `<thead>`. It stays at the top of the viewport while the rows scroll under it. */
export const VirtualListTableHeader = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.thead.class(cn("sticky top-0 z-10 bg-background shadow-[inset_0_-1px_0_var(--color-border)]", options.class))

/** A column header, `<th scope="col">`. */
export const VirtualListTableHead = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.th
    .class(cn("h-9 px-3 text-start align-middle font-medium whitespace-nowrap text-muted-foreground", options.class))
    .attr("scope", "col")

/** The `<tbody>` that holds the rows. The kit adds empty rows that stand in for the ones left out. */
export const VirtualListTableBody = <Msg>(
  h: Html.H<Msg>,
  virtualList: VirtualListParts,
  options: { readonly class?: string | undefined } = {}
) => virtualList.list(h.tbody.class(cn(options.class)))

/**
 * One body row, `<tr>`, with a rule under it and a light wash on hover. Draw
 * one for each index in `virtualList.items`, keyed by the item's own id.
 */
export const VirtualListTableRow = <Msg>(
  h: Html.H<Msg>,
  virtualList: VirtualListParts,
  options: {
    /** The row's index in the whole list, from `virtualList.items`. */
    readonly index: number
    /** The row's own id, never its index. */
    readonly key: string
    readonly class?: string | undefined
  }
) =>
  virtualList.item({
    element: h.tr.key(options.key).class(cn(
      "border-b transition-colors motion-reduce:transition-none hover:bg-muted/50",
      options.class
    )),
    index: options.index
  })

/** A data cell, `<td>`, that doesn't wrap. */
export const VirtualListTableCell = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.td.class(cn("h-9 px-3 py-1.5 align-middle whitespace-nowrap", options.class))
