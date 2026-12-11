// Fibre's styled parts over the Effect UI kit's layout and data components:
// accordion, collapsible, scroll area, swipe, avatar, table, timeline and
// the virtual list and grid.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Accordion, AccordionItem, Avatar, Collapsible, ScrollArea, VirtualGrid, VirtualList } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import {
  AccordionContent,
  AccordionHeader,
  AccordionItemRoot,
  AccordionPanel,
  AccordionRoot,
  AccordionTrigger
} from "../ui/accordion.ts"
import { AvatarCount, AvatarFallback, AvatarGroup, AvatarRoot, AvatarStatus } from "../ui/avatar.ts"
import { CollapsiblePanel, CollapsibleRoot, CollapsibleTrigger } from "../ui/collapsible.ts"
import { ScrollAreaContent, ScrollAreaRoot, ScrollAreaScrollbar, ScrollAreaViewport } from "../ui/scroll-area.ts"
import { swipeActionVariants, swipeCollapseVariants, swipeVariants } from "../ui/swipe.ts"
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
} from "../ui/table.ts"
import {
  Timeline,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineItem,
  TimelineSeparator,
  TimelineTitle
} from "../ui/timeline.ts"
import {
  VirtualGridBody,
  VirtualGridCell,
  VirtualGridHeader,
  VirtualGridHeaderCell,
  VirtualGridRow,
  VirtualGridTable,
  VirtualGridViewport
} from "../ui/virtual-grid.ts"
import { VirtualListItem, VirtualListItems, VirtualListViewport } from "../ui/virtual-list.ts"

const Msg = UiSchema.TaggedEnum({
  Questions: { open: Schema.Array(Schema.String) },
  More: { open: Schema.Boolean },
  Sort: {}
})

const questions = [
  { id: "install", question: "How do I install it?", answer: "With the CLI." },
  { id: "themes", question: "Does it follow my theme?", answer: "Yes." }
] as const

const rows = Array.from({ length: 500 }, (_, index) => ({ id: `row-${index}`, label: `Row ${index + 1}` }))

const Page = Html.component({
  name: "Page",
  model: Schema.Struct({
    open: Schema.Array(Schema.String),
    more: Schema.Boolean,
    sort: Schema.Literals(["ascending", "descending"])
  }),
  message: Msg
}).make({
  init: () => ({ open: ["install"], more: false, sort: "ascending" as const }),
  update: {
    Questions: ($, { open }) => ({ ...$.model, open }),
    More: ($, { open }) => ({ ...$.model, more: open }),
    Sort: ($) => ({ ...$.model, sort: $.model.sort === "ascending" ? "descending" as const : "ascending" as const })
  },
  view: (h, model) =>
    h.main.children(
      h.h2.children("Help"),
      Accordion(h, {
        key: "faq",
        props: { value: model.open },
        onEmit: { Toggled: ({ value }) => Msg.Questions({ open: value }) },
        view: (accordion) =>
          AccordionRoot(h, accordion, { variant: "card" }).children(
            questions.map((entry, index) =>
              AccordionItem(h, {
                key: entry.id,
                props: { value: entry.id, index },
                view: (item) =>
                  AccordionItemRoot(h, item).children(
                    AccordionHeader(h, item, { level: 2 }).children(AccordionTrigger(h, item).children(entry.question)),
                    AccordionPanel(h, item)?.children(AccordionContent(h).children(h.p.children(entry.answer)))
                  )
              })
            )
          )
      }),
      Collapsible(h, {
        key: "more",
        props: { open: model.more },
        onEmit: { Toggled: ({ open }) => Msg.More({ open }), Settled: () => undefined },
        view: (collapsible) =>
          CollapsibleRoot(h, collapsible).children(
            CollapsibleTrigger(h, collapsible).children("Advanced settings"),
            CollapsiblePanel(h, collapsible)?.children(h.p.children("Proxy"))
          )
      }),
      ScrollArea(h, {
        key: "tags",
        view: (scrollArea) =>
          ScrollAreaRoot(h, scrollArea, { class: "h-40" }).children(
            ScrollAreaViewport(h, scrollArea, { fade: "y", label: "Release tags" }).children(
              ScrollAreaContent(h, scrollArea).children(h.p.children("v4.2.0"))
            ),
            ScrollAreaScrollbar(h, scrollArea, { keepMounted: true })
          )
      }),
      h.div.class(swipeCollapseVariants()).children(
        h.div.class(swipeVariants({ variant: "row" })).attr("data-testid", "swiped").children("Invoice paid"),
        h.span.class(swipeActionVariants({ tone: "destructive" })).children("Delete")
      ),
      Avatar(h, {
        key: "ada",
        view: (avatar) =>
          AvatarRoot(h, avatar, { size: "lg" }).children(
            AvatarFallback(h, avatar)?.children(
              h.span.attr("aria-hidden", "true").children("AL"),
              h.span.class("sr-only").children("Ada Lovelace")
            ),
            AvatarStatus(h, { status: "away" })
          )
      }),
      AvatarGroup(h, { label: "Project members" }).children(AvatarCount(h, { count: 3 })),
      TableContainer(h, { label: "Invoices", class: "max-h-40" }).children(
        Table(h, { size: "sm", striped: true }).children(
          TableCaption(h).children("Invoices sent this month"),
          TableHeader(h, { sticky: true }).children(
            TableRow(h).children(
              TableHead(h, { sort: model.sort }).children(
                TableSortButton(h, { direction: model.sort }).on("click", Msg.Sort()).children("Invoice")
              ),
              TableHead(h).children("Client")
            )
          ),
          TableBody(h).children(
            TableRow(h, { selected: true }).key("a").children(TableCell(h).children("INV-1"), TableCell(h).children("Northwind")),
            TableRow(h).key("b").children(TableCell(h).children("INV-2"), TableCell(h).children("Contoso"))
          )
        )
      ),
      Timeline(h).attr("aria-label", "Release history").children(
        ["Released", "Reviewed"].map((title) =>
          TimelineItem(h).key(title).children(
            TimelineSeparator(h).children(TimelineDot(h, { tone: "success" }), TimelineConnector(h)),
            TimelineContent(h).children(TimelineTitle(h).children(title))
          )
        )
      ),
      VirtualList(h, {
        key: "list",
        props: { count: rows.length, itemSize: 36, initialCount: 10 },
        view: (virtualList) =>
          VirtualListViewport(h, virtualList, { label: "Rows" }).children(
            VirtualListItems(h, virtualList).children(
              virtualList.items.map((index) => {
                const row = rows[index]
                return row === undefined ? "" : VirtualListItem(h, virtualList, { index, key: row.id }).children(row.label)
              })
            )
          )
      }),
      VirtualGrid(h, {
        key: "grid",
        props: {
          rows: { count: 1000, size: 32, initialCount: 5, firstPosition: 2 },
          columns: { count: 50, size: 96, initialCount: 3 }
        },
        view: (virtualGrid) =>
          VirtualGridViewport(h, virtualGrid).children(
            VirtualGridTable(h, virtualGrid).attr("aria-label", "Sheet").children(
              VirtualGridHeader(h).children(
                virtualGrid.columns.map((column) => VirtualGridHeaderCell(h, virtualGrid, { index: column }).children(`C${column}`))
              ),
              VirtualGridBody(h, virtualGrid).children(
                virtualGrid.rows.map((row) =>
                  VirtualGridRow(h, virtualGrid, { index: row }).children(
                    virtualGrid.columns.map((column) =>
                      VirtualGridCell(h, virtualGrid, { index: column }).children(`${row}:${column}`)
                    )
                  )
                )
              )
            )
          )
      })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const button = (name: string) => HtmlLocator.role("button", { name })

describe("accordion", () => {
  test("triggers are buttons in headings of the level asked for, and open their region", () =>
    play((p) =>
      Effect.gen(function*() {
        const install = button("How do I install it?")
        const themes = button("Does it follow my theme?")
        yield* p.expect(HtmlLocator.role("heading", { name: "How do I install it?", level: 2 })).toHaveCount(1)
        yield* p.expect(Locator.tag("h3")).toHaveCount(0)
        yield* p.expect(install).toHaveAttribute("aria-expanded", "true")
        yield* p.expect(install).toHaveAttribute("type", "button")
        yield* p.expect(HtmlLocator.role("region", { name: "How do I install it?" })).toHaveCount(1)
        yield* p.expect(themes).toHaveAttribute("aria-expanded", "false")
        yield* p.focus(themes)
        yield* p.click(themes)
        yield* p.expect(themes).toHaveAttribute("aria-expanded", "true")
        yield* p.expect(themes).toHaveAttribute("data-panel-open", "")
        yield* p.expect(install).toHaveAttribute("aria-expanded", "false")
        yield* p.expect(Locator.and(Locator.tag("div"), Locator.attr("data-variant", "card"))).toHaveCount(1)
      })
    ))
})

describe("collapsible", () => {
  test("the trigger says whether the panel is open and opens it", () =>
    play((p) =>
      Effect.gen(function*() {
        const trigger = button("Advanced settings")
        yield* p.expect(trigger).toHaveAttribute("aria-expanded", "false")
        yield* p.expect(Locator.text("Proxy")).toHaveCount(0)
        yield* p.click(trigger)
        yield* p.expect(trigger).toHaveAttribute("aria-expanded", "true")
        yield* p.expect(Locator.text("Proxy")).toHaveCount(1)
      })
    ))
})

describe("scroll area", () => {
  test("the viewport is a named region and the scrollbar is hidden from screen readers", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("region", { name: "Release tags" })).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("data-orientation", "vertical"), Locator.attr("aria-hidden", "true"))).toHaveCount(1)
      })
    ))
})

describe("swipe", () => {
  test("the helpers follow the kit's movement and fold the row once it leaves", () => {
    expect(swipeVariants()).toContain("[translate:var(--swipe-movement-x,0px)_var(--swipe-movement-y,0px)]")
    expect(swipeVariants()).toContain("motion-reduce:transition-none")
    expect(swipeVariants({ variant: "row" })).toContain("min-h-11")
    expect(swipeCollapseVariants({ class: "pb-2" })).toContain("has-[[data-swipe-direction]]:grid-rows-[0fr]")
    expect(swipeCollapseVariants({ class: "pb-2" })).toContain("pb-2")
    expect(swipeActionVariants({ tone: "destructive" })).toContain("text-destructive")
  })
})

describe("avatar", () => {
  test("the fallback, the status and the count are read as words", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.text("Ada Lovelace")).toHaveCount(1)
        const status = HtmlLocator.role("img", { name: "away" })
        yield* p.expect(status).toHaveAttribute("data-status", "away")
        yield* p.expect(HtmlLocator.role("group", { name: "Project members" })).toHaveCount(1)
        yield* p.expect(Locator.text("3 more")).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.text("+3"), Locator.attr("aria-hidden", "true"))).toHaveCount(1)
      })
    ))
})

describe("table", () => {
  test("a labelled container is a named Tab stop; headers have a scope and a sort", () =>
    play((p) =>
      Effect.gen(function*() {
        const region = HtmlLocator.role("region", { name: "Invoices" })
        yield* p.expect(region).toHaveAttribute("tabindex", "0")
        yield* p.focus(region)
        yield* p.expect(HtmlLocator.role("table", { name: "Invoices sent this month" })).toHaveCount(1)
        const invoice = HtmlLocator.role("columnheader", { name: "Invoice" })
        yield* p.expect(invoice).toHaveAttribute("scope", "col")
        yield* p.expect(invoice).toHaveAttribute("aria-sort", "ascending")
        yield* p.expect(HtmlLocator.role("columnheader", { name: "Client" })).toHaveAttribute("aria-sort", false)
        yield* p.click(button("Invoice"))
        yield* p.expect(invoice).toHaveAttribute("aria-sort", "descending")
        yield* p.expect(button("Invoice")).toHaveAttribute("data-direction", "descending")
        yield* p.expect(Locator.attr("data-selected", "")).toHaveCount(1)
      })
    ))
})

describe("timeline", () => {
  test("is a named ordered list whose markers are hidden", () =>
    play((p) =>
      Effect.gen(function*() {
        const list = HtmlLocator.role("list", { name: "Release history" })
        yield* p.expect(list).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("ol"), Locator.attr("data-orientation", "vertical"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("li"), Locator.className("group/timeline-item"))).toHaveCount(2)
        yield* p.expect(Locator.and(Locator.attr("data-variant", "dot"), Locator.attr("aria-hidden", "true"))).toHaveCount(2)
      })
    ))
})

describe("virtual list and grid", () => {
  test("each scrolling box is a named region, and rows say their place in the whole", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("region", { name: "Rows" })).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("role", "listitem"), Locator.attr("aria-posinset", "1"))).toHaveAttribute(
          "aria-setsize",
          "500"
        )
        yield* p.expect(Locator.attr("role", "listitem")).toHaveCount(10)
        yield* p.expect(HtmlLocator.role("region", { name: "Scrolling table" })).toHaveCount(1)
        const table = HtmlLocator.role("table", { name: "Sheet" })
        yield* p.expect(table).toHaveAttribute("aria-rowcount", "1001")
        yield* p.expect(table).toHaveAttribute("aria-colcount", "50")
        // One header cell for each of the three rendered columns.
        yield* p.expect(Locator.attr("role", "columnheader")).toHaveCount(3)
        yield* p.expect(Locator.and(Locator.attr("role", "row"), Locator.attr("aria-rowindex", "2"))).toHaveCount(1)
      })
    ))
})
