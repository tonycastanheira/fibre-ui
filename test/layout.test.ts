// Command palette, sidebar, tree view, resizable panels, carousel and chart.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { Carousel } from "../ui/carousel.ts"
import { Chart, niceMax } from "../ui/chart.ts"
import { CommandPalette } from "../ui/command-palette.ts"
import { ResizablePanels } from "../ui/resizable-panels.ts"
import { Sidebar } from "../ui/sidebar.ts"
import { TreeView, visibleNodes } from "../ui/tree-view.ts"

const nodes = [
  { id: "src", label: "src" },
  { id: "ui", label: "ui", parent: "src" },
  { id: "button", label: "button.ts", parent: "ui" },
  { id: "index", label: "index.ts", parent: "src" },
  { id: "readme", label: "README.md" }
]

const Msg = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Queried: { query: Schema.String },
  Ran: { value: Schema.String },
  Toggled: {},
  TreeToggled: { id: Schema.String, expanded: Schema.Boolean },
  TreeSelected: { id: Schema.String },
  Resized: { size: Schema.Number },
  Slid: { index: Schema.Number }
})

const Page = Html.component({
  name: "Page",
  model: Schema.Struct({
    open: Schema.Boolean,
    query: Schema.String,
    ran: Schema.String,
    collapsed: Schema.Boolean,
    expanded: Schema.Array(Schema.String),
    selected: Schema.optionalKey(Schema.String),
    size: Schema.Number,
    slide: Schema.Number
  }),
  message: Msg
}).make({
  init: () => ({ open: true, query: "", ran: "", collapsed: false, expanded: ["src"], size: 30, slide: 0 }),
  update: {
    Opened: ($, { open }) => ({ ...$.model, open }),
    Queried: ($, { query }) => ({ ...$.model, query }),
    Ran: ($, { value }) => ({ ...$.model, ran: value, open: false }),
    Toggled: ($) => ({ ...$.model, collapsed: !$.model.collapsed }),
    TreeToggled: ($, { expanded, id }) => ({
      ...$.model,
      expanded: expanded ? [...$.model.expanded, id] : $.model.expanded.filter((each) => each !== id)
    }),
    TreeSelected: ($, { id }) => ({ ...$.model, selected: id }),
    Resized: ($, { size }) => ({ ...$.model, size }),
    Slid: ($, { index }) => ({ ...$.model, slide: index })
  },
  view: (h, model) =>
    h.main.children(
      CommandPalette(h, {
        key: "palette",
        open: model.open,
        query: model.query,
        commands: [
          { value: "new", label: "New file", group: "File", keys: ["⌘", "N"] },
          { value: "open", label: "Open file", group: "File" },
          { value: "theme", label: "Toggle theme", group: "View" }
        ],
        onOpenChange: (open) => Msg.Opened({ open }),
        onQuery: (query) => Msg.Queried({ query }),
        onRun: (value) => Msg.Ran({ value })
      }),
      Sidebar(h, {
        label: "Main",
        collapsed: model.collapsed,
        onToggle: Msg.Toggled(),
        current: "home",
        groups: [{ title: "App", items: [{ id: "home", label: "Home", href: "/" }, { id: "docs", label: "Docs", href: "/docs", badge: "3" }] }]
      }),
      TreeView(h, {
        key: "files",
        props: { id: "files", label: "Files", nodes, expanded: model.expanded, ...(model.selected === undefined ? {} : { selected: model.selected }) },
        onEmit: {
          Toggled: ({ expanded, id }) => Msg.TreeToggled({ id, expanded }),
          Selected: ({ id }) => Msg.TreeSelected({ id })
        }
      }),
      ResizablePanels(h, {
        key: "split",
        label: "Resize the panels",
        size: model.size,
        onResize: (size) => Msg.Resized({ size }),
        first: h.p.children("Left"),
        second: h.p.children("Right")
      }),
      Carousel(h, {
        label: "Screenshots",
        count: 3,
        index: model.slide,
        onIndex: (index) => Msg.Slid({ index }),
        slide: (index) => h.p.children(`Picture ${index + 1}`)
      }),
      Chart(h, {
        title: "Downloads",
        summary: "Downloads doubled over the quarter.",
        kind: "line",
        series: [{ key: "npm", label: "npm" }, { key: "jsr", label: "JSR" }],
        data: [{ label: "Jan", values: { npm: 100, jsr: 20 } }, { label: "Feb", values: { npm: 150, jsr: 30 } }, { label: "Mar", values: { npm: 200, jsr: 45 } }]
      }),
      h.output.attrs({ "data-ran": model.ran, "data-selected": model.selected ?? "", "data-expanded": model.expanded.join(","), "data-open": String(model.open) })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const button = (name: string) => HtmlLocator.role("button", { name })

// The same tree and split, laid out right to left.
const RtlPage = Html.component({
  name: "RtlPage",
  model: Schema.Struct({ expanded: Schema.Array(Schema.String), size: Schema.Number }),
  message: Msg
}).make({
  init: () => ({ expanded: ["src"], size: 30 }),
  update: {
    Opened: ($) => $.model,
    Queried: ($) => $.model,
    Ran: ($) => $.model,
    Toggled: ($) => $.model,
    TreeToggled: ($, { expanded, id }) => ({
      ...$.model,
      expanded: expanded ? [...$.model.expanded, id] : $.model.expanded.filter((each) => each !== id)
    }),
    TreeSelected: ($) => $.model,
    Resized: ($, { size }) => ({ ...$.model, size }),
    Slid: ($) => $.model
  },
  view: (h, model) =>
    h.main.children(
      TreeView(h, {
        key: "files",
        props: { id: "files", label: "Files", nodes, expanded: model.expanded, dir: "rtl" },
        onEmit: {
          Toggled: ({ expanded, id }) => Msg.TreeToggled({ id, expanded }),
          Selected: ({ id }) => Msg.TreeSelected({ id })
        }
      }),
      ResizablePanels(h, {
        key: "split",
        label: "Resize the panels",
        size: model.size,
        dir: "rtl",
        onResize: (size) => Msg.Resized({ size }),
        first: h.p.children("Right"),
        second: h.p.children("Left")
      }),
      h.output.attrs({ "data-expanded": model.expanded.join(",") })
    )
})

const mountRtl = HtmlPlay.make(RtlPage, {})
const playRtl = (steps: (p: Effect.Success<typeof mountRtl>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mountRtl.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)
const output = Locator.tag("output")

describe("CommandPalette", () => {
  test("filters as you type and runs the command you pick", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("dialog", { name: "Command palette" })).toHaveCount(1)
        const search = HtmlLocator.role("combobox", { name: "Command palette" })
        yield* p.type(search, "file")
        yield* p.expect(HtmlLocator.role("option")).toHaveCount(2)
        yield* p.expect(Locator.and(HtmlLocator.role("status"), Locator.text("2 results"))).toHaveCount(1)
        yield* p.click(HtmlLocator.role("option", { name: "Open file" }))
        yield* p.expect(output).toHaveAttribute("data-ran", "open")
        yield* p.expect(output).toHaveAttribute("data-open", "false")
      })
    ))
})

describe("Sidebar", () => {
  test("is a named nav that marks the current page and collapses to icons", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("navigation", { name: "Main" })).toHaveCount(1)
        yield* p.expect(Locator.attr("aria-current", "page")).toHaveText("Home")
        yield* p.click(button("Collapse sidebar"))
        yield* p.expect(button("Expand sidebar")).toHaveAttribute("aria-expanded", "false")
        yield* p.expect(HtmlLocator.role("link", { name: "Docs 3" })).toHaveAttribute("title", "Docs")
      })
    ))

  test("points the collapse button at its links, and keeps badges and focus labels when collapsed", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(button("Collapse sidebar")).toHaveAttribute("aria-controls", "sidebar-main-links")
        yield* p.expect(Locator.attr("id", "sidebar-main-links")).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("list", { name: "App" })).toHaveCount(1)
        yield* p.click(button("Collapse sidebar"))
        yield* p.expect(HtmlLocator.role("link", { name: "Docs 3" })).toHaveCount(1)
        yield* p.expect(Locator.attr("data-badge-dot")).toHaveCount(1)
        yield* p.expect(Locator.attr("data-focus-label")).toHaveCount(2)
        yield* p.expect(Locator.and(Locator.attr("data-focus-label"), Locator.attr("aria-hidden", "true"))).toHaveCount(2)
      })
    ))
})

describe("TreeView", () => {
  test("has one tab stop and the tree keyboard", () =>
    play((p) =>
      Effect.gen(function*() {
        const item = (name: string) => HtmlLocator.role("treeitem", { name })
        yield* p.expect(Locator.and(HtmlLocator.role("treeitem"), Locator.attr("tabindex", "0"))).toHaveCount(1)
        yield* p.expect(item("src")).toHaveAttribute("aria-expanded", "true")
        yield* p.focus(item("src"))
        yield* p.keydown(item("src"), "ArrowDown")
        yield* p.expect(Locator.attr("data-node", "ui")).toBeFocused()
        yield* p.keydown(Locator.attr("data-node", "ui"), "ArrowRight")
        yield* p.expect(output).toHaveAttribute("data-expanded", "src,ui")
        yield* p.keydown(Locator.attr("data-node", "ui"), "ArrowRight")
        yield* p.expect(Locator.attr("data-node", "button")).toBeFocused()
        yield* p.keydown(Locator.attr("data-node", "button"), "Enter")
        yield* p.expect(output).toHaveAttribute("data-selected", "button")
        yield* p.keydown(Locator.attr("data-node", "button"), "ArrowLeft")
        yield* p.expect(Locator.attr("data-node", "ui")).toBeFocused()
        yield* p.keydown(Locator.attr("data-node", "ui"), "End")
        yield* p.expect(Locator.attr("data-node", "readme")).toBeFocused()
      })
    ))

  test("right to left, ArrowLeft opens and ArrowRight closes", () =>
    playRtl((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("tree", { name: "Files" })).toHaveAttribute("dir", "rtl")
        yield* p.focus(Locator.attr("data-node", "ui"))
        yield* p.keydown(Locator.attr("data-node", "ui"), "ArrowLeft")
        yield* p.expect(output).toHaveAttribute("data-expanded", "src,ui")
        yield* p.keydown(Locator.attr("data-node", "ui"), "ArrowRight")
        yield* p.expect(output).toHaveAttribute("data-expanded", "src")
        yield* p.keydown(Locator.attr("data-node", "ui"), "ArrowRight")
        yield* p.expect(Locator.attr("data-node", "src")).toBeFocused()
      })
    ))

  test("visibleNodes lists roots and the children of open nodes, in order", () => {
    expect(visibleNodes(nodes, ["src"]).map((node) => node.id)).toEqual(["src", "ui", "index", "readme"])
    expect(visibleNodes(nodes, []).map((node) => node.id)).toEqual(["src", "readme"])
  })
})

describe("ResizablePanels", () => {
  test("the bar is a separator the arrow keys move, within its limits", () =>
    play((p) =>
      Effect.gen(function*() {
        const bar = HtmlLocator.role("separator", { name: "Resize the panels" })
        yield* p.expect(bar).toHaveAttribute("aria-valuenow", "30")
        yield* p.keydown(bar, "ArrowRight")
        yield* p.expect(bar).toHaveAttribute("aria-valuenow", "35")
        yield* p.keydown(bar, "Home")
        yield* p.expect(bar).toHaveAttribute("aria-valuenow", "10")
        yield* p.keydown(bar, "ArrowLeft")
        yield* p.expect(bar).toHaveAttribute("aria-valuenow", "10")
      })
    ))

  test("right to left, ArrowLeft makes the first panel larger", () =>
    playRtl((p) =>
      Effect.gen(function*() {
        const bar = HtmlLocator.role("separator", { name: "Resize the panels" })
        yield* p.keydown(bar, "ArrowLeft")
        yield* p.expect(bar).toHaveAttribute("aria-valuenow", "35")
        yield* p.keydown(bar, "ArrowRight")
        yield* p.keydown(bar, "ArrowRight")
        yield* p.expect(bar).toHaveAttribute("aria-valuenow", "25")
        yield* p.expect(Locator.attr("data-resizable-panels", "split")).toHaveAttribute("dir", "rtl")
      })
    ))
})

describe("Carousel", () => {
  test("moves with its buttons and dots, stops at the ends, and says where it is", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.attr("aria-roledescription", "slide")).toHaveAttribute("aria-label", "Slide 1 of 3")
        yield* p.expect(button("Previous slide")).toHaveAttribute("aria-disabled", "true")
        yield* p.click(button("Next slide"))
        yield* p.expect(Locator.text("Picture 2")).toHaveCount(1)
        yield* p.click(button("Slide 3 of 3"))
        yield* p.expect(button("Slide 3 of 3")).toHaveAttribute("aria-current", "true")
        yield* p.expect(button("Next slide")).toHaveAttribute("aria-disabled", "true")
      })
    ))

  test("gives each dot a 24px target", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.attr("data-dot"), Locator.className("h-6"), Locator.className("min-w-6"))).toHaveCount(3)
      })
    ))
})

describe("Chart", () => {
  test("is one named image, with the numbers in a table", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("img", { name: "Downloads. Downloads doubled over the quarter." })).toHaveCount(1)
        yield* p.expect(Locator.tag("polyline")).toHaveCount(2)
        yield* p.expect(Locator.and(Locator.attr("scope", "row"), Locator.text("Mar"))).toHaveCount(1)
        yield* p.expect(Locator.tag("td")).toHaveCount(6)
      })
    ))

  test("niceMax rounds the axis up to 1, 2 or 5 of a power of ten", () => {
    expect([0, 7, 12, 45, 200, 201].map(niceMax)).toEqual([1, 10, 20, 50, 200, 500])
    // Data that isn't a number gives the default scale, not NaN coordinates.
    expect([Number.NaN, Number.POSITIVE_INFINITY].map(niceMax)).toEqual([1, 1])
  })
})
