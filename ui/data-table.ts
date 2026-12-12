import { Effect, Queue, Schema, Stream } from "effect"
import { Command, Component, Mount, UiSchema, type View } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { AlertDialog, Checkbox, Menu, Select } from "effect/ui/kit"
import { Download, ListFilter, Columns3 } from "lucide"
import { cn } from "#lib/cn"
import {
  AlertDialogBackdrop,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogViewport
} from "#ui/alert-dialog"
import { Badge } from "#ui/badge"
import { Button, buttonVariants } from "#ui/button"
import { CheckboxIndicator, CheckboxRoot } from "#ui/checkbox"
import { Empty, EmptyHeader, EmptyTitle } from "#ui/empty"
import { Icon } from "#ui/icon"
import { MenuCheckboxItem, MenuChevron, MenuPopup, MenuPositioner, MenuTrigger } from "#ui/menu"
import {
  Pagination,
  PaginationButton,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
  paginationRange
} from "#ui/pagination"
import { SearchInput, searchInputRef } from "#ui/search-input"
import {
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPopup,
  SelectPositioner,
  SelectTrigger,
  SelectValue
} from "#ui/select"
import { Skeleton } from "#ui/skeleton"
import { Spinner } from "#ui/spinner"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
  TableSortButton
} from "#ui/table"

/**
 * One column of a `DataTable` whose rows are `Row`. The server sorts and
 * filters, so a column says only how to draw its cells and what people may
 * do with it. `id`, `header`, `sortable` and `hideable` mean what they mean
 * in effect-table's columns.
 */
export interface Column<Row, Msg = never> {
  /** Names the column in `TableQuery.sort` and in `hidden`. Unique in the table. */
  readonly id: string
  /** The header's text, such as "Name". */
  readonly header: string
  /** Draws the column's cell for a row: text, or an element such as a badge or a link. */
  readonly cell: (row: Row) => View.Input<Msg>
  /** Makes the header a button that sorts by the column: ascending, then descending, then not at all. Off by default. */
  readonly sortable?: boolean | undefined
  /** Lines the cells up at the `start` or the `end`. Put numbers at the `end`. `start` by default. */
  readonly align?: "start" | "end" | undefined
  /** The column's CSS width, such as "12rem". It fits its content when left out. */
  readonly width?: string | undefined
  /** Lists the column in the Columns menu, so people can hide it. Off by default. */
  readonly hideable?: boolean | undefined
}

/** Which way a column is sorted. */
export const TableSortDirection = Schema.Literals(["ascending", "descending"])

/**
 * What the server needs to answer with a page: the search, the sort, the
 * filters and the page. It is a Schema, so it goes over HTTP or into a URL
 * as it is.
 */
export const TableQuery = Schema.Struct({
  /** The search text. Empty for none. */
  search: Schema.String,
  /** The sorted column and its direction. None when left out. */
  sort: Schema.optional(Schema.Struct({ column: Schema.String, direction: TableSortDirection })),
  /** The values chosen in each filter, by filter id. A filter with none chosen is left out. */
  filters: Schema.Record(Schema.String, Schema.Array(Schema.String)),
  /** The page shown, counting from 1. */
  page: Schema.Number,
  /** How many rows a page holds. */
  pageSize: Schema.Number
})

/** What the server needs to answer with a page. */
export type TableQuery = typeof TableQuery.Type

/** A filter in the bar: a menu of values to tick. */
export type DataTableFilter = {
  /** Names the filter in `TableQuery.filters`. */
  readonly id: string
  /** The filter button's text, such as "Status". */
  readonly label: string
  /** The values to pick from. */
  readonly options: ReadonlyArray<{ readonly value: string; readonly label: string }>
}

/** An action for the selected rows, such as "Archive". */
export type DataTableBulkAction = {
  /** What `onBulkAction` reports. */
  readonly id: string
  /** The button's text, such as "Remove". It is also the confirm button's text. */
  readonly label: string
  /** Asks to confirm in an alert dialog first, for an action that deletes or can't be undone. */
  readonly destructive?: boolean | undefined
}

/** A count, as a number for plurals and as text written for the locale. */
type Count = { readonly count: number; readonly formatted: string }

/** Every piece of text the table shows or says to a screen reader. */
export type DataTableLabels = {
  /** Names the search field, from the table's own `label`, so two tables on a page have different names. */
  readonly search: (options: { readonly label: string }) => string
  /** Shown in the empty search field. */
  readonly searchPlaceholder: string
  /** Names the button that clears the search. */
  readonly clearSearch: string
  /** Said after a filter's name while values are chosen in it. The badge shows the number. */
  readonly filterChosen: (options: Count) => string
  /** The button that empties every filter. */
  readonly clearFilters: string
  /** The column visibility menu's button. */
  readonly columns: string
  /** The export button. */
  readonly export: string
  /** Said after a search or a filter: how many rows match. */
  readonly results: (options: Count) => string
  /** The footer's place in the rows, such as "1–25 of 240", from numbers already written for the locale. */
  readonly range: (options: { readonly from: string; readonly to: string; readonly total: string }) => string
  /** How many rows are selected. */
  readonly selected: (options: Count) => string
  /** The button that selects every matching row, across pages. */
  readonly selectAll: (options: Count) => string
  /** The button that clears the selection. */
  readonly clearSelection: string
  /** Names the header checkbox. */
  readonly selectPage: string
  /** Names a row's checkbox, from the row's name. */
  readonly selectRow: (options: { readonly name: string }) => string
  /** A row's name when `rowLabel` isn't given, from its place on the page. */
  readonly row: (options: { readonly position: string }) => string
  /** Said while a page loads. */
  readonly loading: string
  /** Shown when no rows match, unless `empty` is given. */
  readonly empty: string
  /** Names the page size select. */
  readonly rowsPerPage: string
  /** Names the pages' landmark, from the table's `label`. */
  readonly pagination: (options: { readonly label: string }) => string
  /** Names the previous page button. */
  readonly previousPage: string
  /** Names the next page button. */
  readonly nextPage: string
  /** Names a page's button, from its number already written for the locale. */
  readonly page: (options: { readonly page: string }) => string
  /** The question before a destructive bulk action. */
  readonly confirmBulk: (options: Count & { readonly action: string }) => string
  /** The line under the question. */
  readonly cannotUndo: string
  /** The button that closes the question without acting. */
  readonly cancel: string
}

/** The English defaults. */
export const dataTableLabels: DataTableLabels = {
  search: ({ label }) => `Search ${label}`,
  searchPlaceholder: "Search…",
  clearSearch: "Clear the search",
  filterChosen: ({ formatted }) => `${formatted} chosen`,
  clearFilters: "Clear filters",
  columns: "Columns",
  export: "Export CSV",
  results: ({ count, formatted }) => (count === 1 ? `${formatted} result` : `${formatted} results`),
  range: ({ from, to, total }) => `${from}–${to} of ${total}`,
  selected: ({ formatted }) => `${formatted} selected`,
  selectAll: ({ formatted }) => `Select all ${formatted}`,
  clearSelection: "Clear selection",
  selectPage: "Select every row on this page",
  selectRow: ({ name }) => `Select ${name}`,
  row: ({ position }) => `Row ${position}`,
  loading: "Loading",
  empty: "No results",
  rowsPerPage: "Rows per page",
  pagination: ({ label }) => `${label}, pages`,
  previousPage: "Previous page",
  nextPage: "Next page",
  page: ({ page }) => `Page ${page}`,
  confirmBulk: ({ action, count, formatted }) => (count === 1 ? `${action} 1 row?` : `${action} ${formatted} rows?`),
  cannotUndo: "This can't be undone.",
  cancel: "Cancel"
}

/** The page sizes the footer offers. */
const pageSizes = [25, 50, 100]

/** The sort after a press on a column's header: ascending, then descending, then none. */
const nextSort = (options: { readonly query: TableQuery; readonly column: string }): TableQuery["sort"] =>
  options.query.sort?.column !== options.column
    ? { column: options.column, direction: "ascending" }
    : options.query.sort.direction === "ascending"
    ? { column: options.column, direction: "descending" }
    : undefined

/** What a search or a filter changed, so the count is said only after those. */
const signatureOf = (query: TableQuery) =>
  JSON.stringify([query.search, Object.entries(query.filters).filter(([, values]) => values.length > 0).sort(([a], [b]) => a.localeCompare(b))])

const countOf = (options: { readonly count: number; readonly locale: string | undefined }): Count => ({
  count: options.count,
  formatted: new Intl.NumberFormat(options.locale).format(options.count)
})

const Labels = Schema.declare((input: unknown): input is DataTableLabels => typeof input === "object" && input !== null)

const FilterSchema = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  options: Schema.Array(Schema.Struct({ value: Schema.String, label: Schema.String }))
})

const BulkActionSchema = Schema.Struct({ id: Schema.String, label: Schema.String, destructive: Schema.optional(Schema.Boolean) })

const ColumnSchema = Schema.Struct({ id: Schema.String, header: Schema.String, hidden: Schema.Boolean })

const focusOn = (ref: Parameters<typeof HtmlCommand.Focus.make>[0]["ref"]) => HtmlCommand.Focus.make({ ref }).pipe(Command.asNoop)

// The bar above the table: search, filters, columns, export, the selection
// and its actions, and the live region that says the count. It keeps what
// is only the bar's business: the search being typed, which menu is open,
// and which action is waiting to be confirmed.

const BarMessage = UiSchema.TaggedEnum({
  Typed: { value: Schema.String },
  Settled: { value: Schema.String },
  ClearedSearch: {},
  Opened: { popup: Schema.NullOr(Schema.String) },
  PickedFilter: { filter: Schema.String, value: Schema.String, checked: Schema.Boolean },
  ClearedFilters: {},
  PickedColumn: { column: Schema.String, checked: Schema.Boolean },
  Exported: {},
  SelectedAll: {},
  ClearedSelection: {},
  Pressed: { action: Schema.String },
  Confirmed: {},
  Dismissed: {},
  Changed: {}
})

const BarEvents = UiSchema.TaggedEnum({
  Queried: { query: TableQuery },
  Hid: { ids: Schema.Array(Schema.String) },
  Exported: {},
  SelectedAll: {},
  ClearedSelection: {},
  Ran: { action: Schema.String }
})

// Waits for typing to stop. `switch` drops the wait a newer key press started over.
const Debounce = Command.make("fibre/DataTableSearch", { args: { value: Schema.String }, mode: "switch" }, ({ value }) =>
  Effect.sleep("300 millis").pipe(Effect.as(BarMessage.Settled({ value }))))

// "Clear filters", the selection's buttons and a confirmed action go away
// once pressed, and focus would go with them to the page. It goes to the
// search instead, which starts the bar.
const KeepFocus = Mount.make("fibre/DataTableKeepFocus", {}, (bar: HTMLElement) =>
  Stream.callback<never>(() =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const focusout = (event: FocusEvent) => {
          const left = event.target
          if (!(left instanceof HTMLElement) || event.relatedTarget !== null) return
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              const now = document.activeElement
              if (left.isConnected || !bar.isConnected || (now !== null && now !== document.body)) return
              bar.querySelector<HTMLElement>("input")?.focus()
            })
          )
        }
        bar.addEventListener("focusout", focusout)
        return focusout
      }),
      (focusout) => Effect.sync(() => bar.removeEventListener("focusout", focusout))
    )
  ).pipe(Stream.runDrain, Effect.as(Component.noop)))

const Bar = Html.component({
  name: "DataTableBar",
  props: Schema.Struct({
    id: Schema.String,
    label: Schema.String,
    query: TableQuery,
    total: Schema.Number,
    loading: Schema.Boolean,
    filters: Schema.Array(FilterSchema),
    columns: Schema.Array(ColumnSchema),
    exportable: Schema.Boolean,
    count: Schema.Number,
    offerAll: Schema.Boolean,
    allSelected: Schema.Boolean,
    bulkActions: Schema.Array(BulkActionSchema),
    labels: Labels,
    locale: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({
    draft: Schema.String,
    typing: Schema.Boolean,
    open: Schema.NullOr(Schema.String),
    confirming: Schema.NullOr(Schema.String),
    signature: Schema.String,
    waiting: Schema.Boolean,
    announced: Schema.NullOr(Schema.Number),
    said: Schema.Number
  }),
  message: BarMessage,
  events: BarEvents
}).make({
  init: ($) => ({
    draft: $.props.query.search,
    typing: false,
    open: null,
    confirming: null,
    signature: signatureOf($.props.query),
    waiting: false,
    announced: null,
    said: 0
  }),
  onPropsChange: () => BarMessage.Changed(),
  update: {
    Typed: ($, { value }) => $.set({ ...$.model, draft: value, typing: true }).run(Debounce.make({ value })),
    Settled: ($, { value }) => {
      const model = { ...$.model, typing: false }
      return value === $.props.query.search
        ? model
        : $.set(model).emit(BarEvents.Queried({ query: { ...$.props.query, search: value, page: 1 } }))
    },
    ClearedSearch: ($) =>
      $.set({ ...$.model, draft: "", typing: false })
        .run(Command.interrupt(Debounce))
        .emit(BarEvents.Queried({ query: { ...$.props.query, search: "", page: 1 } }))
        .run(focusOn(searchInputRef(`${$.props.id}-search`))),
    Opened: ($, { popup }) => ({ ...$.model, open: popup }),
    PickedFilter: ($, { checked, filter, value }) => {
      const chosen = ($.props.query.filters[filter] ?? []).filter((each) => each !== value)
      const next = checked ? [...chosen, value] : chosen
      const filters = Object.fromEntries([
        ...Object.entries($.props.query.filters).filter(([id]) => id !== filter),
        ...(next.length === 0 ? [] : [[filter, next] as const])
      ])
      return $.emit(BarEvents.Queried({ query: { ...$.props.query, filters, page: 1 } }))
    },
    ClearedFilters: ($) => $.emit(BarEvents.Queried({ query: { ...$.props.query, filters: {}, page: 1 } })),
    PickedColumn: ($, { checked, column }) => {
      const hidden = $.props.columns.filter((each) => each.hidden && each.id !== column).map((each) => each.id)
      return $.emit(BarEvents.Hid({ ids: checked ? hidden : [...hidden, column] }))
    },
    Exported: ($) => $.emit(BarEvents.Exported()),
    SelectedAll: ($) => $.emit(BarEvents.SelectedAll()),
    ClearedSelection: ($) => $.emit(BarEvents.ClearedSelection()),
    Pressed: ($, { action }) =>
      $.props.bulkActions.some((each) => each.id === action && each.destructive === true)
        ? { ...$.model, confirming: action }
        : $.emit(BarEvents.Ran({ action })),
    Confirmed: ($) =>
      $.model.confirming === null
        ? $.model
        : $.set({ ...$.model, confirming: null }).emit(BarEvents.Ran({ action: $.model.confirming })),
    Dismissed: ($) => ({ ...$.model, confirming: null }),
    // The search follows the app's unless a search is being typed. The count
    // is said once the page a search or filter asked for has loaded.
    Changed: ($) => {
      const signature = signatureOf($.props.query)
      const waiting = $.model.waiting || signature !== $.model.signature
      const draft = $.model.typing ? $.model.draft : $.props.query.search
      return waiting && !$.props.loading
        ? { ...$.model, draft, signature, waiting: false, announced: $.props.total, said: $.model.said + 1 }
        : { ...$.model, draft, signature, waiting }
    }
  },
  view: (h, model) => {
    const props = h.props
    const labels = props.labels
    const locale = props.locale
    const count = (value: number) => countOf({ count: value, locale })
    const active = props.filters.filter((filter) => (props.query.filters[filter.id] ?? []).length > 0)
    const hideable = props.columns
    const opener = (popup: string) => ({
      RequestedOpen: () => BarMessage.Opened({ popup }),
      RequestedClose: () => BarMessage.Opened({ popup: null }),
      Highlighted: () => undefined,
      RequestedQuery: () => undefined,
      Settled: () => undefined
    })

    const filterMenu = (filter: Schema.Schema.Type<typeof FilterSchema>) => {
      const chosen = props.query.filters[filter.id] ?? []
      const popup = `filter:${filter.id}`
      return Menu(h, {
        key: `filter-${filter.id}`,
        props: {
          open: model.open === popup,
          sideOffset: 6,
          items: filter.options.map((option) => ({ value: option.value, label: option.label, checked: chosen.includes(option.value) }))
        },
        onEmit: {
          ...opener(popup),
          Picked: ({ checked, value }) => BarMessage.PickedFilter({ filter: filter.id, value, checked: checked === true })
        },
        view: (menu) =>
          h.div.children(
            MenuTrigger(h, menu, { size: "sm", variant: "outline", class: "border-dashed" }).children(
              Icon(h, { icon: ListFilter }),
              filter.label,
              chosen.length === 0 ? "" : Badge(h, { variant: "secondary", size: "sm" }).attr("aria-hidden", "true").children(count(chosen.length).formatted),
              chosen.length === 0 ? "" : h.span.class("sr-only").children(`, ${labels.filterChosen(count(chosen.length))}`),
              MenuChevron(h)
            ),
            MenuPositioner(h, menu).children(
              MenuPopup(h, menu).children(...filter.options.map((option) => MenuCheckboxItem(h, menu, { value: option.value }).children(option.label)))
            )
          )
      })
    }

    const columnsMenu = Menu(h, {
      key: "columns",
      props: {
        open: model.open === "columns",
        sideOffset: 6,
        align: "end",
        items: hideable.map((column) => ({ value: column.id, label: column.header, checked: !column.hidden }))
      },
      onEmit: {
        ...opener("columns"),
        Picked: ({ checked, value }) => BarMessage.PickedColumn({ column: value, checked: checked === true })
      },
      view: (menu) =>
        h.div.children(
          MenuTrigger(h, menu, { size: "sm", variant: "outline" }).children(Icon(h, { icon: Columns3 }), labels.columns, MenuChevron(h)),
          MenuPositioner(h, menu).children(
            MenuPopup(h, menu).children(...hideable.map((column) => MenuCheckboxItem(h, menu, { value: column.id }).children(column.header)))
          )
        )
    })

    const confirming = props.bulkActions.find((action) => action.id === model.confirming)
    const confirm = AlertDialog(h, {
      key: "confirm",
      props: { open: confirming !== undefined },
      onEmit: {
        RequestedOpen: () => undefined,
        RequestedClose: () => BarMessage.Dismissed(),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div.class("contents").children(dialog.portal(h.div)?.children(
          AlertDialogBackdrop(h, dialog),
          AlertDialogViewport(h, dialog).children(
            AlertDialogPopup(h, dialog, { size: "sm" }).children(
              AlertDialogHeader(h).children(
                AlertDialogTitle(h, dialog).children(labels.confirmBulk({ ...count(props.count), action: confirming?.label ?? "" })),
                AlertDialogDescription(h, dialog).children(labels.cannotUndo)
              ),
              AlertDialogFooter(h).children(
                dialog.initialFocus(dialog.close(h.button.class(buttonVariants({ variant: "outline" })))).children(labels.cancel),
                Button(h, { variant: "destructive", onPress: BarMessage.Confirmed() }).children(confirming?.label ?? "")
              )
            )
          )
        ))
    })

    const selection = props.count === 0 ? "" : h.div
      .class("flex flex-wrap items-center gap-2 rounded-md bg-brand-wash px-3 py-1.5 text-[13px]")
      .attr("data-data-table-selection", "")
      .children(
        // A status, so a change in the count is said, such as when unticking a row ends "every row".
        h.span.class("font-medium").attrs({ role: "status", "data-data-table-selected": "" }).children(labels.selected(count(props.count))),
        props.offerAll ? Button(h, { variant: "link", size: "sm", onPress: BarMessage.SelectedAll() }).children(labels.selectAll(count(props.total))) : "",
        Button(h, { variant: "ghost", size: "sm", onPress: BarMessage.ClearedSelection() }).children(labels.clearSelection),
        h.div.class("ms-auto flex flex-wrap gap-2").children(
          ...props.bulkActions.map((action) =>
            Button(h, {
              variant: action.destructive === true ? "destructive" : "outline",
              size: "sm",
              onPress: BarMessage.Pressed({ action: action.id })
            }).children(action.label)
          )
        ),
        confirm
      )

    return h.div.class("grid gap-2").onMount(KeepFocus()).children(
      h.div.class("flex flex-wrap items-center gap-2").children(
        SearchInput(h, {
          key: `${props.id}-search`,
          label: labels.search({ label: props.label }),
          value: model.draft,
          placeholder: labels.searchPlaceholder,
          onUpdate: (value) => BarMessage.Typed({ value }),
          onClear: () => BarMessage.ClearedSearch(),
          labels: { clear: labels.clearSearch },
          class: "w-full sm:w-64"
        }),
        ...props.filters.map(filterMenu),
        active.length === 0 ? "" : Button(h, { variant: "ghost", size: "sm", onPress: BarMessage.ClearedFilters() }).children(labels.clearFilters),
        h.div.class("ms-auto flex flex-wrap gap-2").children(
          hideable.length === 0 ? "" : columnsMenu,
          props.exportable
            ? Button(h, { variant: "outline", size: "sm", onPress: BarMessage.Exported() }).children(Icon(h, { icon: Download }), labels.export)
            : ""
        )
      ),
      selection,
      // Said once, after the page a search or filter asked for has loaded. The text is
      // drawn anew each time, keyed by how often it was said, so the same count is said again.
      h.p.class("sr-only").attrs({ role: "status", "data-data-table-results": "" }).children(
        model.announced === null ? "" : h.span.key(`said-${model.said}`).children(labels.results(count(model.announced)))
      )
    )
  }
})

// The footer: where these rows are among all of them, the page size and the pages.

const FooterMessage = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean }, Went: { page: Schema.Number }, Sized: { size: Schema.Number } })
const FooterEvents = UiSchema.TaggedEnum({ Queried: { query: TableQuery } })

const Footer = Html.component({
  name: "DataTableFooter",
  props: Schema.Struct({
    label: Schema.String,
    query: TableQuery,
    total: Schema.Number,
    labels: Labels,
    locale: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: FooterMessage,
  events: FooterEvents
}).make({
  init: () => ({ open: false }),
  update: {
    Opened: (_, { open }) => ({ open }),
    Went: ($, { page }) => (page === $.props.query.page ? $.model : $.emit(FooterEvents.Queried({ query: { ...$.props.query, page } }))),
    Sized: ($, { size }) =>
      $.set({ open: false }).emit(FooterEvents.Queried({ query: { ...$.props.query, pageSize: size, page: 1 } }))
  },
  view: (h, model) => {
    const { labels, locale, query, total } = h.props
    const number = new Intl.NumberFormat(locale)
    const pages = Math.max(1, Math.ceil(total / Math.max(1, query.pageSize)))
    const page = Math.min(Math.max(1, query.page), pages)
    const from = total === 0 ? 0 : (page - 1) * query.pageSize + 1
    const to = Math.min(page * query.pageSize, total)
    const sizes = pageSizes.includes(query.pageSize) ? pageSizes : [...pageSizes, query.pageSize].sort((a, b) => a - b)
    const pageLabels = { navigation: labels.pagination({ label: h.props.label }), previous: labels.previousPage, next: labels.nextPage, page: labels.page }
    return h.div.class("flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[13px]").children(
      h.p.class("m-0 text-muted-foreground tabular-nums").attr("data-data-table-range", "").children(
        labels.range({ from: number.format(from), to: number.format(to), total: number.format(total) })
      ),
      h.div.class("flex flex-wrap items-center gap-x-4 gap-y-2").children(
        Select(h, {
          key: "size",
          props: { open: model.open, value: String(query.pageSize), items: sizes.map((size) => ({ value: String(size), label: number.format(size) })) },
          onEmit: {
            RequestedOpen: () => FooterMessage.Opened({ open: true }),
            RequestedClose: () => FooterMessage.Opened({ open: false }),
            Picked: ({ value }) => (typeof value === "string" ? FooterMessage.Sized({ size: Number(value) }) : undefined),
            Settled: () => undefined
          },
          view: (select) =>
            h.div.class("flex items-center gap-2").children(
              SelectLabel(h, select, { class: "mb-0 font-normal text-muted-foreground" }).children(labels.rowsPerPage),
              SelectTrigger(h, select, { size: "sm", class: "min-w-16" }).children(SelectValue(h, select), SelectIcon(h, select)),
              SelectPositioner(h, select).children(
                SelectPopup(h, select, { size: "sm" }).children(
                  ...sizes.map((size) =>
                    SelectItem(h, select, { value: String(size) }).children(
                      SelectItemText(h, select).children(number.format(size)),
                      SelectItemIndicator(h, select, { value: String(size) })
                    )
                  )
                )
              )
            )
        }),
        Pagination(h, { label: pageLabels.navigation, class: "w-auto" }).children(
          PaginationContent(h).children(
            PaginationItem(h).children(
              PaginationPrevious(h, { iconOnly: true, size: "sm", disabled: page <= 1, labels: pageLabels })
                .on("click", FooterMessage.Went({ page: Math.max(1, page - 1) }))
            ),
            ...paginationRange({ page, total: pages }).map((entry) =>
              PaginationItem(h).children(
                typeof entry === "number"
                  ? PaginationButton(h, { page: entry, active: entry === page, size: "sm", locale, labels: pageLabels })
                    .on("click", FooterMessage.Went({ page: entry }))
                  : PaginationEllipsis(h, { class: "size-7" })
              )
            ),
            PaginationItem(h).children(
              PaginationNext(h, { iconOnly: true, size: "sm", disabled: page >= pages, labels: pageLabels })
                .on("click", FooterMessage.Went({ page: Math.min(pages, page + 1) }))
            )
          )
        )
      )
    )
  }
})

// The rows' keyboard: one row is a Tab stop, ArrowUp and ArrowDown move
// between rows, Home and End to the first and last, Space selects and
// Enter opens. Headless, so the rows and their cells stay the app's.

// What in a cell takes its own clicks and keys, such as a link or a button in it.
const control = "a[href], button, input, select, textarea, label, summary, [contenteditable=''], [contenteditable='true'], [role='button'], [role='link'], [role='checkbox'], [role='switch'], [role='menuitem']"

// Opens the row on a click in one of its cells, unless the click is on a
// control in the cell: a link follows its address and a button does its own
// work, and neither opens the row. The host's handlers can't tell where in a
// cell a click landed, so this listens on the row itself.
const OpenOnClick = Mount.makeStream("fibre/DataTableOpenOnClick", {}, (row: HTMLElement) =>
  Stream.callback<void>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const click = (event: MouseEvent) => {
          const target = event.target instanceof Element ? event.target : null
          const cell = target?.closest("[data-opens-row]") ?? null
          const inner = target?.closest(control) ?? null
          if (cell !== null && row.contains(cell) && (inner === null || !cell.contains(inner))) Queue.offerUnsafe(queue, undefined)
        }
        row.addEventListener("click", click)
        return click
      }),
      (click) => Effect.sync(() => row.removeEventListener("click", click))
    )
  ))

/** The table's moving parts, for tests: the mount that opens a row on a click in a cell. */
export const DataTableParts = { OpenOnClick }

const RowRef = Html.ref("DataTableRow", "tr")

/** A row's ref, for the app to give it focus: `dataTableRowRef({ id: "people", row: "p-12" })`. */
export const dataTableRowRef = (options: { readonly id: string; readonly row: string }) => RowRef.at(`${options.id}/${options.row}`)

const RowsMessage = UiSchema.TaggedEnum({ Focused: { row: Schema.String }, Pressed: { row: Schema.String, key: Schema.String }, Held: {} })
const RowsEvents = UiSchema.TaggedEnum({ Toggled: { row: Schema.String }, Opened: { row: Schema.String } })

const Rows = Html.component({
  name: "DataTableRows",
  props: Schema.Struct({ id: Schema.String, rows: Schema.Array(Schema.String), selectable: Schema.Boolean, openable: Schema.Boolean }),
  model: Schema.Struct({ active: Schema.NullOr(Schema.String) }),
  message: RowsMessage,
  events: RowsEvents
}).make({
  init: () => ({ active: null }),
  update: {
    Focused: (_, { row }) => ({ active: row }),
    Held: ($) => $.model,
    Pressed: ($, { key, row }) => {
      const { id, rows } = $.props
      const index = rows.indexOf(row)
      if (key === " ") return $.props.selectable ? $.emit(RowsEvents.Toggled({ row })) : $.model
      if (key === "Enter") return $.props.openable ? $.emit(RowsEvents.Opened({ row })) : $.model
      const to = key === "ArrowDown" ? index + 1 : key === "ArrowUp" ? index - 1 : key === "Home" ? 0 : rows.length - 1
      const next = rows[Math.min(Math.max(to, 0), rows.length - 1)]
      return next === undefined ? $.model : $.set({ active: next }).run(focusOn(dataTableRowRef({ id, row: next })))
    }
  },
  parts: (p, model) => {
    const { id, rows } = p.props
    const active = model.active !== null && rows.includes(model.active) ? model.active : rows[0]
    const keys = ["ArrowDown", "ArrowUp", "Home", "End", " ", "Enter"]
    return {
      /** A body row: a Tab stop while it is the active one, with the keys above. */
      row: p.part("tr", (b, row: string) =>
        b
          .ref(dataTableRowRef({ id, row }))
          .attrs({ tabindex: row === active ? "0" : "-1", "data-row": row })
          .on("focus", RowsMessage.Focused({ row }))
          .on(
            "keydown",
            ({ alt, ctrl, editable, key, meta, shift }) =>
              editable || alt || ctrl || meta || shift || !keys.includes(key) ? undefined : RowsMessage.Pressed({ row, key }),
            { preventDefault: true }
          )),
      /**
       * A row's checkbox: out of the Tab order, since Space on the row
       * selects, and it takes no focus from a press, so Space never reaches
       * both the box and its row.
       */
      checkbox: p.part("button", (b) => b.attr("tabindex", "-1").on("mousedown", RowsMessage.Held(), { preventDefault: true })),
      /**
       * A cell: keys pressed inside it, such as Enter on a link or Space on
       * a button, are its content's own. The host gives a key to the
       * innermost element with a handler, so this one, which takes none,
       * keeps it from the row.
       */
      cell: p.part("td", (b) => b.on("keydown", () => undefined))
    }
  }
})

/**
 * A table of records the server sorts, filters, searches and pages: the
 * component draws the current page and asks for changes with `onQuery`.
 *
 * Above it, a bar with the search (sent 300ms after typing stops), a menu
 * of checkboxes for each filter, "Clear filters", a Columns menu and Export
 * CSV. Sortable headers cycle ascending, descending, then none. With
 * `selected`, a checkbox column selects rows; the header box selects the
 * page and then offers every matching row, which `allSelected` reports
 * without listing them. Below it, "1–25 of 240", the page size and the pages.
 *
 * Keep `query` in the model, send it to the server on `onQuery`, and set
 * `loading` until the page is back.
 */
export const DataTable = <Msg, Row>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the table's parts keep their own state under it. */
    readonly id: string
    /** Names the table, as its caption (hidden) and its pages' landmark, such as "Learners". */
    readonly label: string
    /** The columns, in order. */
    readonly columns: ReadonlyArray<Column<Row, Msg>>
    /** The rows of the current page, as the server sent them. */
    readonly rows: ReadonlyArray<Row>
    /** A row's id, unique across every page. */
    readonly rowId: (row: Row) => string
    /** Names a row's checkbox, such as a person's name. "Row 3" when left out. */
    readonly rowLabel?: ((row: Row) => string) | undefined
    /** How many rows match the query, across every page. */
    readonly total: number
    /** The search, sort, filters and page shown. Keep it in the model. */
    readonly query: TableQuery
    /** While a page loads: the rows dim under a spinner, or skeleton rows stand in when there are none. */
    readonly loading: boolean
    /** The message to send with the new query after a search, sort, filter, page or page size change. Store it and fetch. */
    readonly onQuery: (query: TableQuery) => Msg
    /** The filters in the bar. A filter's chosen values go in `query.filters` under its id. */
    readonly filters?: ReadonlyArray<DataTableFilter> | undefined
    /** The selected rows' ids, which may be on other pages. Selection is on when given with `onSelect`. */
    readonly selected?: ReadonlyArray<string> | undefined
    /** Whether every row matching the query is selected, beyond those listed in `selected`. Pass back what `onSelect` sent. */
    readonly allSelected?: boolean | undefined
    /** The message to send with the new selection, and whether it is every matching row. */
    readonly onSelect?: ((ids: ReadonlyArray<string>, allSelected: boolean) => Msg) | undefined
    /** Actions for the selected rows, shown in the bar while rows are selected. */
    readonly bulkActions?: ReadonlyArray<DataTableBulkAction> | undefined
    /**
     * The message to send for a bulk action, with the selected ids. When
     * `allSelected` is true, act on every row matching the query: `ids`
     * lists only the ones picked one by one.
     */
    readonly onBulkAction?: ((actionId: string, ids: ReadonlyArray<string>, allSelected: boolean) => Msg) | undefined
    /** The ids of hidden columns. Only `hideable` columns can be hidden. */
    readonly hidden?: ReadonlyArray<string> | undefined
    /** The message to send with the hidden column ids after a change in the Columns menu. The menu shows only with it. */
    readonly onHidden?: ((ids: ReadonlyArray<string>) => Msg) | undefined
    /** Shows "Export CSV"; the message it sends. The app builds the file, usually on the server, for the whole query. */
    readonly onExport?: (() => Msg) | undefined
    /** The message to send when a row is opened, by a click on a cell or Enter on the row. A click on a link or a button in a cell, and keys pressed on one, are its own and don't open the row. */
    readonly onRowOpen?: ((id: string) => Msg) | undefined
    /** Shown in place of the rows when none match. "No results" when left out. */
    readonly empty?: View.Input<Msg> | undefined
    /** A BCP 47 tag, such as "pt-BR", for the numbers. The browser's when left out. */
    readonly locale?: string | undefined
    /** Your own wording, such as a translation. See `DataTableLabels`. */
    readonly labels?: Partial<DataTableLabels> | undefined
    /** Classes for the box the rows scroll in. It is at most 70% of the screen tall, so the header stays in view: change it with a `max-h-*` class. */
    readonly class?: string | undefined
  }
) => {
  const labels = { ...dataTableLabels, ...options.labels }
  const { id, query, rows, total } = options
  const locale = options.locale === undefined ? {} : { locale: options.locale }
  const number = new Intl.NumberFormat(options.locale)
  const hidden = options.hidden ?? []
  const columns = options.columns.filter((column) => column.hideable !== true || !hidden.includes(column.id))
  const onSelect = options.onSelect
  const selectable = options.selected !== undefined && onSelect !== undefined
  const selected = options.selected ?? []
  const allSelected = selectable && options.allSelected === true
  const ids = rows.map(options.rowId)
  const isChecked = (row: string) => allSelected || selected.includes(row)
  const pageChecked = ids.length > 0 && ids.every(isChecked)
  const pageSome = ids.some(isChecked)
  const count = allSelected ? total : selected.length
  const span = columns.length + (selectable ? 1 : 0)

  const select = (next: ReadonlyArray<string>, all: boolean) => (onSelect === undefined ? undefined : onSelect(next, all))
  const toggleRow = (row: string) =>
    allSelected
      ? select(ids.filter((each) => each !== row), false)
      : selected.includes(row)
      ? select(selected.filter((each) => each !== row), false)
      : select([...selected, row], false)
  const togglePage = (checked: boolean) =>
    checked
      ? select([...selected, ...ids.filter((each) => !selected.includes(each))], false)
      : select(selected.filter((each) => !ids.includes(each)), false)

  // Under 640px the table scrolls sideways and keeps its first column, after the checkboxes, in place.
  const pinned = (options: { readonly index: number; readonly selected: boolean }) =>
    options.index === 0
      ? cn("max-sm:sticky max-sm:z-[1]", selectable ? "max-sm:start-10" : "max-sm:start-0", options.selected ? "max-sm:bg-brand-wash" : "max-sm:bg-background")
      : ""
  const checkboxCell = (selectedRow: boolean) =>
    cn("w-10 min-w-10 max-sm:sticky max-sm:start-0 max-sm:z-[1]", selectedRow ? "max-sm:bg-brand-wash" : "max-sm:bg-background")
  const aligned = (column: Column<Row, Msg>) => (column.align === "end" ? "text-end" : "")
  const width = (column: Column<Row, Msg>) => (column.width === undefined ? {} : { width: column.width, minWidth: column.width })

  const head = TableHeader(h, { sticky: true }).children(
    TableRow(h).children(
      selectable
        ? TableHead(h, { class: checkboxCell(false) }).children(
          Checkbox(h, {
            key: `${id}-page`,
            props: { checked: pageChecked, indeterminate: pageSome && !pageChecked, disabled: ids.length === 0 },
            onEmit: { Toggled: ({ checked }) => togglePage(checked) },
            view: (checkbox) => CheckboxRoot(h, checkbox).attr("aria-label", labels.selectPage).children(CheckboxIndicator(h, checkbox))
          })
        )
        : "",
      ...columns.map((column, index) => {
        const direction = query.sort?.column === column.id ? query.sort.direction : undefined
        return TableHead(h, { ...(direction === undefined ? {} : { sort: direction }), class: cn(aligned(column), pinned({ index, selected: false })) })
          .style(width(column))
          .children(
            column.sortable === true
              ? TableSortButton(h, { direction: direction ?? "none" })
                .on("click", options.onQuery({ ...query, sort: nextSort({ query, column: column.id }), page: 1 }))
                .children(column.header)
              : column.header
          )
      })
    )
  )

  const skeletons = Array.from({ length: Math.min(Math.max(1, query.pageSize), 10) }, (_, index) =>
    TableRow(h).attr("data-skeleton", "").children(
      ...Array.from({ length: span }, (_, cell) => TableCell(h).key(`skeleton-${index}-${cell}`).children(Skeleton(h, { shape: "text", class: cell === 0 && selectable ? "size-4" : "" })))
    ).key(`skeleton-${index}`)
  )

  const empty = TableRow(h, { class: "hover:bg-transparent" }).attr("data-empty", "").children(
    TableCell(h, { class: "whitespace-normal" }).attr("colspan", String(Math.max(1, span))).children(
      options.empty ?? Empty(h, { size: "sm" }).children(EmptyHeader(h).children(EmptyTitle(h).children(labels.empty)))
    )
  )

  const body = Rows(h, {
    key: `${id}-rows`,
    props: { id, rows: ids, selectable, openable: options.onRowOpen !== undefined },
    onEmit: {
      Toggled: ({ row }) => toggleRow(row),
      Opened: ({ row }) => options.onRowOpen?.(row)
    },
    view: (parts) =>
      TableBody(h, { class: cn(options.loading && rows.length > 0 && "opacity-50 transition-opacity duration-(--duration-fast) motion-reduce:transition-none") }).children(
        ...(rows.length === 0
          ? options.loading ? skeletons : [empty]
          : rows.map((row, index) => {
            const rowId = ids[index] ?? ""
            const checked = isChecked(rowId)
            const name = options.rowLabel?.(row) ?? labels.row({ position: number.format(index + 1) })
            const tr = parts.row(TableRow(h, { selected: checked, class: "outline-offset-[-2px]" }), rowId).key(rowId)
            const open = options.onRowOpen
            return (open === undefined ? tr : tr.onMount(OpenOnClick().pipe(Mount.map(() => open(rowId))))).children(
              selectable
                ? TableCell(h, { class: checkboxCell(checked) }).children(
                  Checkbox(h, {
                    key: `${id}-row-${rowId}`,
                    props: { checked },
                    onEmit: { Toggled: () => toggleRow(rowId) },
                    view: (checkbox) =>
                      parts.checkbox(CheckboxRoot(h, checkbox)).attr("aria-label", labels.selectRow({ name })).children(CheckboxIndicator(h, checkbox))
                  })
                )
                : "",
              ...columns.map((column, columnIndex) => {
                const cell = parts.cell(
                  TableCell(h, { class: cn(aligned(column), pinned({ index: columnIndex, selected: checked }), options.onRowOpen !== undefined && "cursor-pointer") })
                )
                  .key(column.id)
                return (options.onRowOpen === undefined ? cell : cell.attr("data-opens-row", "")).children(column.cell(row))
              })
            )
          }))
      )
  })

  return h.div.class("grid min-w-0 gap-3").attr("data-data-table", id).children(
    Bar(h, {
      key: `${id}-bar`,
      props: {
        id,
        label: options.label,
        query,
        total,
        loading: options.loading,
        filters: options.filters ?? [],
        columns: options.onHidden === undefined
          ? []
          : options.columns.filter((column) => column.hideable === true).map((column) => ({ id: column.id, header: column.header, hidden: hidden.includes(column.id) })),
        exportable: options.onExport !== undefined,
        count: selectable ? count : 0,
        offerAll: selectable && pageChecked && !allSelected && total > selected.length,
        allSelected,
        bulkActions: (options.bulkActions ?? []).map((action) => ({ id: action.id, label: action.label, destructive: action.destructive === true })),
        labels,
        ...locale
      },
      onEmit: {
        Queried: ({ query }) => options.onQuery(query),
        Hid: ({ ids }) => options.onHidden?.(ids),
        Exported: () => options.onExport?.(),
        SelectedAll: () => select(selected, true),
        ClearedSelection: () => select([], false),
        Ran: ({ action }) => options.onBulkAction?.(action, selected, allSelected)
      }
    }),
    h.div.class("relative min-w-0").children(
      TableContainer(h, { class: cn("max-h-[70vh] rounded-md border", options.class) }).children(
        Table(h).attr("aria-busy", options.loading ? "true" : "false").children(
          TableCaption(h, { class: "sr-only" }).children(options.label),
          head,
          body
        )
      ),
      options.loading && rows.length > 0
        ? h.div.class("pointer-events-none absolute inset-0 grid place-items-center").children(Spinner(h, { label: labels.loading, variant: "muted" }))
        : options.loading
        ? h.span.class("sr-only").attr("role", "status").children(labels.loading)
        : ""
    ),
    Footer(h, { key: `${id}-footer`, props: { label: options.label, query, total, labels, ...locale }, onEmit: { Queried: ({ query }) => options.onQuery(query) } })
  )
}
