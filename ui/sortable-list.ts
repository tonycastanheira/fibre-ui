import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { SortableList as KitSortableList } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What the list says to a screen reader as a row moves. Pass your own to translate it. */
export type SortableListLabels = {
  readonly handle: (label: string) => string
  readonly pickedUp: (options: { label: string; position: number; count: number }) => string
  readonly moved: (options: { label: string; position: number; count: number }) => string
  readonly dropped: (options: { label: string; position: number; count: number }) => string
  readonly cancelled: (options: { label: string; position: number; count: number }) => string
}

export const sortableListLabels: SortableListLabels = {
  handle: (label) => `Move ${label}`,
  pickedUp: ({ count, label, position }) =>
    `${label} picked up, ${position} of ${count}. Use the arrow keys to move it, Enter to drop it, Escape to cancel.`,
  moved: ({ count, position }) => `${position} of ${count}.`,
  dropped: ({ count, label, position }) => `${label} dropped, ${position} of ${count}.`,
  cancelled: ({ count, label, position }) => `Move cancelled. ${label} is back at ${position} of ${count}.`
}

const Grip = <Msg>(h: Html.H<Msg>) =>
  h.svg.class("size-4").attrs({ viewBox: "0 0 16 16", fill: "currentColor", "aria-hidden": "true" }).children(
    ...[4, 8, 12].flatMap((y) => [6, 10].map((x) => h.circle.attrs({ cx: String(x), cy: String(y), r: "1.25" })))
  )

/**
 * Rows a person can put in order, on the kit's `SortableList`: drag a row, or
 * press its handle and use the arrow keys. A line shows where the row will
 * land, and the rest stay put until it does, so nothing jumps under the
 * pointer. Every step is said to a screen reader.
 *
 * You own the order: apply `onReorder`'s `{ from, to }` by splicing the row out
 * at `from` and back in at `to`.
 */
export const SortableList = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the list keeps the move in progress under it. */
    readonly key: string
    /** The list's name, such as "Priorities". */
    readonly label: string
    /** The rows in their order now. `label` names the row's handle and is read out as it moves. */
    readonly rows: ReadonlyArray<{ readonly id: string; readonly label: string }>
    /** A row's content. Defaults to its label. */
    readonly row?: ((id: string) => View.Content<Msg>) | undefined
    /** The message to send when a row is dropped in a new place: its index before and after. */
    readonly onReorder: (move: { readonly from: number; readonly to: number }) => Msg
    /** Stops every row from moving, and fades the list. */
    readonly disabled?: boolean | undefined
    /** Your own wording for the handles and what is said as a row moves, such as a translation. */
    readonly labels?: Partial<SortableListLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...sortableListLabels, ...options.labels }
  const labelOf = (id: string) => options.rows.find((row) => row.id === id)?.label ?? id
  return KitSortableList(h, {
    key: options.key,
    props: { items: options.rows.map((row) => row.id), disabled: options.disabled === true },
    onEmit: ({ from, to }) => options.onReorder({ from, to }),
    view: (sortable) => {
      const said = sortable.announcement
      const sentence = said === undefined ? "" : (() => {
        const details = { label: labelOf(said.id), position: said.position, count: said.count }
        return said._tag === "PickedUp"
          ? labels.pickedUp(details)
          : said._tag === "Moved"
          ? labels.moved(details)
          : said._tag === "Dropped"
          ? labels.dropped(details)
          : labels.cancelled(details)
      })()
      return h.div.class(cn("grid gap-1", options.class)).children(
        sortable.list(h.ul)
          .class("m-0 grid list-none gap-1 p-0 text-[13px] data-[disabled]:opacity-60")
          .attr("role", "list")
          .attr("aria-label", options.label)
          .children(
            ...options.rows.map((row) =>
              sortable.item({ element: h.li, id: row.id })
                .class(
                  "relative flex items-center gap-2 rounded-md border bg-card py-1.5 pe-3 ps-1 " +
                    "data-[dragging]:z-10 data-[dragging]:shadow-lg data-[dragging]:[translate:var(--sortable-drag-x)_var(--sortable-drag-y)] " +
                    "data-[moving]:border-ring " +
                    // The landing line, just outside the row it lands next to.
                    "before:pointer-events-none before:absolute before:inset-x-1 before:hidden before:h-0.5 before:rounded-full before:bg-ring " +
                    "data-[drop-position=before]:before:block data-[drop-position=before]:before:-top-[3px] " +
                    "data-[drop-position=after]:before:block data-[drop-position=after]:before:-bottom-[3px]"
                )
                .attr("data-row", row.id)
                .children(
                  sortable.handle({ element: h.button, id: row.id })
                    .class(
                      "grid size-7 shrink-0 cursor-grab place-items-center rounded-sm text-muted-foreground hover:bg-accent " +
                        "hover:text-foreground aria-pressed:bg-accent aria-pressed:text-foreground data-[disabled]:cursor-not-allowed"
                    )
                    .attr("aria-label", labels.handle(row.label))
                    .children(Grip(h)),
                  h.div.class("min-w-0 flex-1").children(options.row === undefined ? row.label : options.row(row.id))
                )
            )
          ),
        sortable.status(h.div.class("sr-only")).children(sentence)
      )
    }
  })
}
