// The data table: the queries it asks for (sort cycle, debounced search,
// filters, pages), selection across pages with "select all", the confirm
// before a destructive bulk action, loading without a jump in height, the
// rows' keyboard and the numbers written for the locale.
import { Effect, Schema } from "effect"
import { TestClock } from "effect/testing"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { type Column, DataTable, dataTableLabels, DataTableParts, TableQuery } from "../ui/data-table.ts"

const { OpenOnClick } = DataTableParts

type Person = { readonly id: string; readonly name: string; readonly group: string }

const groups = ["nurse", "doctor", "porter"]
const people: ReadonlyArray<Person> = Array.from({ length: 240 }, (_, index) => ({
  id: `p${index + 1}`,
  name: `Person ${String(index + 1).padStart(3, "0")}`,
  group: groups[index % 3] ?? "nurse"
}))

// What the server would answer: filtered, sorted and cut to the page.
const answer = (query: TableQuery) => {
  const chosen = query.filters["group"] ?? []
  const matching = people
    .filter((person) => person.name.toLowerCase().includes(query.search.toLowerCase()))
    .filter((person) => chosen.length === 0 || chosen.includes(person.group))
  const sorted = query.sort === undefined
    ? matching
    : [...matching].sort((a, b) => (query.sort?.direction === "descending" ? -1 : 1) * a.name.localeCompare(b.name))
  return { rows: sorted.slice((query.page - 1) * query.pageSize, query.page * query.pageSize), total: matching.length }
}

const columns: ReadonlyArray<Column<Person>> = [
  { id: "name", header: "Name", cell: (person) => person.name, sortable: true },
  { id: "group", header: "Role", cell: (person) => person.group, hideable: true },
  { id: "badge", header: "Badge", cell: (person) => person.id.toUpperCase(), align: "end", hideable: true }
]

const start: TableQuery = { search: "", filters: {}, page: 1, pageSize: 25 }

const Msg = UiSchema.TaggedEnum({
  Queried: { query: TableQuery },
  Selected: { ids: Schema.Array(Schema.String), all: Schema.Boolean },
  Hid: { ids: Schema.Array(Schema.String) },
  Ran: { action: Schema.String, ids: Schema.Array(Schema.String), all: Schema.Boolean },
  Opened: { id: Schema.String },
  Exported: {},
  Loading: { loading: Schema.Boolean },
  Blank: {}
})

const Page = Html.component({
  name: "DataTablePage",
  props: Schema.Struct({ locale: Schema.optional(Schema.String), total: Schema.optional(Schema.Number) }),
  model: Schema.Struct({
    query: TableQuery,
    selected: Schema.Array(Schema.String),
    all: Schema.Boolean,
    hidden: Schema.Array(Schema.String),
    loading: Schema.Boolean,
    blank: Schema.Boolean,
    ran: Schema.String,
    opened: Schema.String,
    queries: Schema.Number,
    exported: Schema.Boolean
  }),
  message: Msg
}).make({
  init: () => ({ query: start, selected: [], all: false, hidden: [], loading: false, blank: false, ran: "", opened: "", queries: 0, exported: false }),
  update: {
    Queried: ($, { query }) => ({ ...$.model, query, queries: $.model.queries + 1 }),
    Selected: ($, { all, ids }) => ({ ...$.model, selected: ids, all }),
    Hid: ($, { ids }) => ({ ...$.model, hidden: ids }),
    Ran: ($, { action, all, ids }) => ({ ...$.model, ran: `${action}:${ids.length}:${all}` }),
    Opened: ($, { id }) => ({ ...$.model, opened: id }),
    Exported: ($) => ({ ...$.model, exported: true }),
    Loading: ($, { loading }) => ({ ...$.model, loading }),
    Blank: ($) => ({ ...$.model, blank: true })
  },
  view: (h, model) => {
    const page = answer(model.query)
    return h.main.children(
      h.button.on("click", Msg.Loading({ loading: true })).children("start loading"),
      h.button.on("click", Msg.Loading({ loading: false })).children("stop loading"),
      h.button.on("click", Msg.Blank()).children("blank"),
      DataTable(h, {
        id: "people",
        label: "People",
        columns,
        rows: model.blank ? [] : page.rows,
        rowId: (person) => person.id,
        rowLabel: (person) => person.name,
        total: h.props.total ?? page.total,
        query: model.query,
        loading: model.loading,
        onQuery: (query) => Msg.Queried({ query }),
        filters: [{ id: "group", label: "Staff group", options: groups.map((group) => ({ value: group, label: group[0]!.toUpperCase() + group.slice(1) })) }],
        selected: model.selected,
        allSelected: model.all,
        onSelect: (ids, all) => Msg.Selected({ ids, all }),
        bulkActions: [{ id: "archive", label: "Archive" }, { id: "remove", label: "Remove", destructive: true }],
        onBulkAction: (action, ids, all) => Msg.Ran({ action, ids, all }),
        hidden: model.hidden,
        onHidden: (ids) => Msg.Hid({ ids }),
        onExport: () => Msg.Exported(),
        onRowOpen: (id) => Msg.Opened({ id }),
        locale: h.props.locale
      }),
      h.output.attrs({
        "data-query": JSON.stringify(model.query),
        "data-queries": String(model.queries),
        "data-selected": String(model.selected.length),
        "data-all": String(model.all),
        "data-ran": model.ran,
        "data-opened": model.opened,
        "data-hidden": model.hidden.join(","),
        "data-exported": String(model.exported)
      })
    )
  }
})

const mount = (props: { readonly locale?: string; readonly total?: number }) => HtmlPlay.make(Page, props)
const run = (props: { readonly locale?: string; readonly total?: number }) =>
(steps: (p: Effect.Success<ReturnType<typeof mount>>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(
    mount(props).pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer()), Effect.provide(TestClock.layer())) as Effect.Effect<void>
  )
const play = run({})

const output = Locator.tag("output")
const button = (name: string | RegExp) => HtmlLocator.role("button", { name })
const queried = (query: Partial<TableQuery>) => JSON.stringify({ ...start, ...query })
const bodyRows = Locator.inside(Locator.tag("tbody"), Locator.tag("tr"))
const row = (id: string) => Locator.attr("data-row", id)

describe("DataTable", () => {
  test("draws a table with a hidden caption, the page and the range", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("table", { name: "People" })).toHaveCount(1)
        yield* p.expect(Locator.tag("caption")).toHaveText("People")
        yield* p.expect(bodyRows).toHaveCount(25)
        yield* p.expect(Locator.attr("data-data-table-range", "")).toHaveText("1–25 of 240")
        yield* p.expect(HtmlLocator.role("navigation", { name: "People, pages" })).toHaveCount(1)
      })
    ))

  test("a sortable header cycles ascending, descending, then none, and goes back to page 1", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(button("Page 2"))
        yield* p.expect(output).toHaveAttribute("data-query", queried({ page: 2 }))
        yield* p.click(button("Name"))
        yield* p.expect(output).toHaveAttribute("data-query", queried({ sort: { column: "name", direction: "ascending" } }))
        yield* p.expect(Locator.attr("aria-sort", "ascending")).toHaveText("Name")
        yield* p.click(button("Name"))
        yield* p.expect(output).toHaveAttribute("data-query", queried({ sort: { column: "name", direction: "descending" } }))
        yield* p.expect(Locator.attr("aria-sort", "descending")).toHaveCount(1)
        yield* p.click(button("Name"))
        yield* p.expect(output).toHaveAttribute("data-query", JSON.stringify({ ...start, sort: undefined }))
        yield* p.expect(Locator.attr("aria-sort")).toHaveCount(0)
      })
    ))

  test("the search is sent 300ms after typing stops, and the count is said", () =>
    play((p) =>
      Effect.gen(function*() {
        const field = HtmlLocator.role("searchbox", { name: "Search People" })
        yield* p.type(field, "Person 0")
        yield* TestClock.adjust("200 millis")
        yield* p.type(field, "Person 00")
        yield* TestClock.adjust("299 millis")
        yield* p.expect(output).toHaveAttribute("data-queries", "0")
        yield* TestClock.adjust("1 millis")
        yield* p.expect(output).toHaveAttribute("data-query", queried({ search: "Person 00" }))
        yield* p.expect(output).toHaveAttribute("data-queries", "1")
        yield* p.expect(Locator.attr("data-data-table-results", "")).toHaveText("9 results")
        yield* p.click(button("Clear the search"))
        yield* p.expect(output).toHaveAttribute("data-query", queried({ search: "" }))
        yield* p.expect(field).toBeFocused()
      })
    ))

  test("a filter's menu ticks values, shows a count, and Clear filters empties them", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(button(/Staff group/))
        yield* p.click(HtmlLocator.role("menuitemcheckbox", { name: "Nurse" }))
        yield* p.expect(output).toHaveAttribute("data-query", queried({ filters: { group: ["nurse"] } }))
        yield* p.click(HtmlLocator.role("menuitemcheckbox", { name: "Porter" }))
        yield* p.expect(output).toHaveAttribute("data-query", queried({ filters: { group: ["nurse", "porter"] } }))
        yield* p.expect(button(/Staff group.*2 chosen/)).toHaveCount(1)
        yield* p.expect(Locator.attr("data-data-table-results", "")).toHaveText("160 results")
        yield* p.click(HtmlLocator.role("menuitemcheckbox", { name: "Nurse" }))
        yield* p.expect(output).toHaveAttribute("data-query", queried({ filters: { group: ["porter"] } }))
        yield* p.press("Escape")
        yield* p.click(button("Clear filters"))
        yield* p.expect(output).toHaveAttribute("data-query", queried({ filters: {} }))
        yield* p.expect(button("Clear filters")).toHaveCount(0)
      })
    ))

  test("the header box selects the page, then offers every row across pages", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(HtmlLocator.role("checkbox", { name: "Select Person 002" }))
        yield* p.expect(output).toHaveAttribute("data-selected", "1")
        yield* p.expect(HtmlLocator.role("checkbox", { name: "Select every row on this page" })).toHaveAttribute("aria-checked", "mixed")
        yield* p.click(HtmlLocator.role("checkbox", { name: "Select every row on this page" }))
        yield* p.expect(output).toHaveAttribute("data-selected", "25")
        yield* p.expect(Locator.text("25 selected")).toHaveCount(1)
        yield* p.click(button("Select all 240"))
        yield* p.expect(output).toHaveAttribute("data-all", "true")
        yield* p.expect(Locator.text("240 selected")).toHaveCount(1)
        // Rows on the next page show as selected too.
        yield* p.click(button("Page 2"))
        yield* p.expect(HtmlLocator.role("checkbox", { name: "Select Person 030" })).toHaveAttribute("aria-checked", "true")
        yield* p.click(button("Archive"))
        yield* p.expect(output).toHaveAttribute("data-ran", "archive:25:true")
        yield* p.click(button("Clear selection"))
        yield* p.expect(output).toHaveAttribute("data-selected", "0")
        yield* p.expect(output).toHaveAttribute("data-all", "false")
      })
    ))

  test("a destructive bulk action asks first, and Cancel does nothing", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(HtmlLocator.role("checkbox", { name: "Select Person 001" }))
        yield* p.click(HtmlLocator.role("checkbox", { name: "Select Person 003" }))
        yield* p.click(button("Remove"))
        yield* p.expect(HtmlLocator.role("alertdialog", { name: "Remove 2 rows?" })).toHaveCount(1)
        yield* p.expect(output).toHaveAttribute("data-ran", "")
        yield* p.click(button("Cancel"))
        yield* p.expect(HtmlLocator.role("alertdialog")).toHaveCount(0)
        yield* p.expect(output).toHaveAttribute("data-ran", "")
        yield* p.click(button("Remove"))
        yield* p.click(Locator.inside(HtmlLocator.role("alertdialog"), button("Remove")))
        yield* p.expect(output).toHaveAttribute("data-ran", "remove:2:false")
      })
    ))

  test("loading keeps the rows, dimmed, or draws skeleton rows when there are none", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(button("start loading"))
        yield* p.expect(Locator.attr("aria-busy", "true")).toHaveCount(1)
        yield* p.expect(bodyRows).toHaveCount(25)
        yield* p.expect(HtmlLocator.role("status", { name: "Loading" })).toHaveCount(1)
        yield* p.click(button("blank"))
        yield* p.expect(Locator.attr("data-skeleton", "")).toHaveCount(10)
        yield* p.click(button("stop loading"))
        yield* p.expect(Locator.attr("aria-busy", "false")).toHaveCount(1)
        yield* p.expect(Locator.attr("data-empty", "")).toHaveText("No results")
      })
    ))

  test("ArrowUp and ArrowDown move between rows, Space selects and Enter opens", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(row("p1")).toHaveAttribute("tabindex", "0")
        yield* p.expect(row("p2")).toHaveAttribute("tabindex", "-1")
        yield* p.focus(row("p1"))
        yield* p.press("ArrowDown")
        yield* p.expect(row("p2")).toBeFocused()
        yield* p.press("ArrowDown")
        yield* p.press("ArrowUp")
        yield* p.expect(row("p2")).toBeFocused()
        yield* p.expect(row("p2")).toHaveAttribute("tabindex", "0")
        yield* p.press(" ")
        yield* p.expect(output).toHaveAttribute("data-selected", "1")
        yield* p.press("Enter")
        yield* p.expect(output).toHaveAttribute("data-opened", "p2")
        yield* p.press("End")
        yield* p.expect(row("p25")).toBeFocused()
        // A click in a cell comes from the row's own listener, which TestHost doesn't run.
        yield* p.expectMount(row("p7"), OpenOnClick())
        yield* p.mounted(row("p7"), OpenOnClick)
        yield* p.expect(output).toHaveAttribute("data-opened", "p7")
      })
    ))

  test("a press on a row's checkbox leaves focus where it was, so Space selects once", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.focus(row("p1"))
        yield* p.click(HtmlLocator.role("checkbox", { name: "Select Person 003" }))
        yield* p.expect(row("p1")).toBeFocused()
        yield* p.expect(HtmlLocator.role("checkbox", { name: "Select Person 003" })).toHaveAttribute("tabindex", "-1")
      })
    ))

  test("the Columns menu hides a column, and the page size goes back to page 1", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(button(/Columns/))
        yield* p.click(HtmlLocator.role("menuitemcheckbox", { name: "Role" }))
        yield* p.expect(output).toHaveAttribute("data-hidden", "group")
        yield* p.expect(HtmlLocator.role("columnheader", { name: "Role" })).toHaveCount(0)
        yield* p.press("Escape")
        yield* p.click(button("Page 3"))
        yield* p.click(HtmlLocator.role("combobox", { name: "Rows per page" }))
        yield* p.click(HtmlLocator.role("option", { name: "50" }))
        yield* p.expect(output).toHaveAttribute("data-query", queried({ page: 1, pageSize: 50 }))
        yield* p.click(button("Export CSV"))
        yield* p.expect(output).toHaveAttribute("data-exported", "true")
      })
    ))

  test("a search with the same count says it again", () =>
    play((p) =>
      Effect.gen(function*() {
        const field = HtmlLocator.role("searchbox", { name: "Search People" })
        const said = Locator.inside(Locator.attr("data-data-table-results", ""), Locator.tag("span"))
        yield* p.type(field, "Person 01")
        yield* TestClock.adjust("300 millis")
        yield* p.expect(said).toHaveText("10 results")
        const first = p.root.get(said)
        yield* p.type(field, "Person 02")
        yield* TestClock.adjust("300 millis")
        yield* p.expect(output).toHaveAttribute("data-query", queried({ search: "Person 02" }))
        yield* p.expect(said).toHaveText("10 results")
        // Drawn anew, so a screen reader hears it as new text.
        expect(p.root.get(said)).not.toBe(first)
      })
    ))

  test("unticking a row while every row is selected keeps this page's other rows, and says the new count", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(HtmlLocator.role("checkbox", { name: "Select every row on this page" }))
        yield* p.click(button("Select all 240"))
        const selectedCount = Locator.and(Locator.attr("role", "status"), Locator.attr("data-data-table-selected", ""))
        yield* p.expect(selectedCount).toHaveText("240 selected")
        yield* p.click(HtmlLocator.role("checkbox", { name: "Select Person 002" }))
        yield* p.expect(output).toHaveAttribute("data-all", "false")
        yield* p.expect(output).toHaveAttribute("data-selected", "24")
        yield* p.expect(selectedCount).toHaveText("24 selected")
      })
    ))

  test("writes the range and the counts for the locale", () =>
    run({ locale: "pt-BR", total: 1240 })((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.attr("data-data-table-range", "")).toHaveText("1–25 of 1.240")
        yield* p.click(HtmlLocator.role("checkbox", { name: "Select every row on this page" }))
        yield* p.expect(button("Select all 1.240")).toHaveCount(1)
      })
    ))

  test("every English default is a plain string or a function of its values", () => {
    expect(dataTableLabels.range({ from: "1", to: "25", total: "240" })).toBe("1–25 of 240")
    expect(dataTableLabels.results({ count: 1, formatted: "1" })).toBe("1 result")
    expect(dataTableLabels.confirmBulk({ action: "Remove", count: 3, formatted: "3" })).toBe("Remove 3 rows?")
  })
})

// A cell holding a link and a button: their clicks and keys are their own.
const ControlsMsg = UiSchema.TaggedEnum({ Selected: { ids: Schema.Array(Schema.String) }, Opened: { id: Schema.String }, Pressed: {}, Queried: {} })

const ControlsPage = Html.component({
  name: "DataTableControlsPage",
  model: Schema.Struct({ selected: Schema.Array(Schema.String), opened: Schema.String, pressed: Schema.Number }),
  message: ControlsMsg
}).make({
  init: () => ({ selected: [], opened: "", pressed: 0 }),
  update: {
    Selected: ($, { ids }) => ({ ...$.model, selected: ids }),
    Opened: ($, { id }) => ({ ...$.model, opened: id }),
    Pressed: ($) => ({ ...$.model, pressed: $.model.pressed + 1 }),
    Queried: ($) => $.model
  },
  view: (h, model) =>
    h.main.children(
      DataTable(h, {
        id: "controls",
        label: "Controls",
        columns: [
          { id: "name", header: "Name", cell: (person: Person) => h.a.attr("href", `/people/${person.id}`).children(person.name) },
          { id: "act", header: "Act", cell: () => h.button.attr("type", "button").on("click", ControlsMsg.Pressed()).children("Nudge") }
        ],
        rows: people.slice(0, 3),
        rowId: (person) => person.id,
        rowLabel: (person) => person.name,
        total: 3,
        query: start,
        loading: false,
        onQuery: () => ControlsMsg.Queried(),
        selected: model.selected,
        onSelect: (ids) => ControlsMsg.Selected({ ids }),
        onRowOpen: (id) => ControlsMsg.Opened({ id })
      }),
      h.output.attrs({ "data-selected": String(model.selected.length), "data-opened": model.opened, "data-pressed": String(model.pressed) })
    )
})

describe("DataTable cells with controls", () => {
  test("Enter on a link and Space on a button in a cell neither open nor select the row", () =>
    Effect.runPromise(
      HtmlPlay.make(ControlsPage, {}).pipe(
        Effect.flatMap((p) =>
          Effect.gen(function*() {
            const link = HtmlLocator.role("link", { name: "Person 001" })
            yield* p.focus(link)
            // Neither key reaches the row: the cell takes them and sends nothing, so the link keeps its own Enter.
            yield* p.press("Enter")
            yield* p.expectIgnored()
            yield* p.press(" ")
            yield* p.expectIgnored()
            yield* p.expect(output).toHaveAttribute("data-opened", "")
            yield* p.expect(output).toHaveAttribute("data-selected", "0")
            yield* p.focus(Locator.inside(row("p2"), HtmlLocator.role("button", { name: "Nudge" })))
            yield* p.press(" ")
            yield* p.expectIgnored()
            yield* p.expect(output).toHaveAttribute("data-selected", "0")
            // The row itself still answers its keys.
            yield* p.focus(row("p1"))
            yield* p.press("Enter")
            yield* p.expect(output).toHaveAttribute("data-opened", "p1")
          })
        ),
        Effect.scoped,
        Effect.provide(TestHost.layer()),
        Effect.provide(TestClock.layer())
      ) as Effect.Effect<void>
    ))
})
