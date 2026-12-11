// Regression tests for the app and navigation blocks' browser QA: command
// palette, sidebar, tree view, resizable panels, carousel, table of contents,
// app shell, copy button and banner. Layout-only fixes (the sidebar's focus
// label staying beside its link as the page scrolls, the banner wrapping) were
// checked in Chromium; here their classes and the semantics are held.
import { Effect, Schema } from "effect"
import { TestClock } from "effect/testing"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { afterEach, describe, test } from "vitest"
import { AppShell } from "../ui/app-shell.ts"
import { Banner } from "../ui/banner.ts"
import { Carousel } from "../ui/carousel.ts"
import { CommandPalette } from "../ui/command-palette.ts"
import { CopyButton } from "../ui/copy-button.ts"
import { ResizablePanels } from "../ui/resizable-panels.ts"
import { Sidebar } from "../ui/sidebar.ts"
import { TableOfContents } from "../ui/table-of-contents.ts"
import { TreeView } from "../ui/tree-view.ts"

let clipboard: Array<string> = []
Object.defineProperty(globalThis.navigator, "clipboard", {
  configurable: true,
  value: { writeText: (text: string) => Promise.resolve(void clipboard.push(text)) }
})
afterEach(() => {
  clipboard = []
})

const nodes = [
  { id: "src", label: "src" },
  { id: "ui", label: "ui", parent: "src" },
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
  Slid: { index: Schema.Number },
  Dismissed: {}
})

const Page = Html.component({
  name: "QaAppnavPage",
  model: Schema.Struct({
    open: Schema.Boolean,
    query: Schema.String,
    ran: Schema.String,
    collapsed: Schema.Boolean,
    expanded: Schema.Array(Schema.String),
    size: Schema.Number,
    slide: Schema.Number
  }),
  message: Msg
}).make({
  init: () => ({ open: true, query: "", ran: "", collapsed: true, expanded: ["src"], size: 30, slide: 0 }),
  update: {
    Opened: ($, { open }) => ({ ...$.model, open }),
    Queried: ($, { query }) => ({ ...$.model, query }),
    Ran: ($, { value }) => ({ ...$.model, ran: value }),
    Toggled: ($) => ({ ...$.model, collapsed: !$.model.collapsed }),
    TreeToggled: ($, { expanded, id }) => ({
      ...$.model,
      expanded: expanded ? [...$.model.expanded, id] : $.model.expanded.filter((each) => each !== id)
    }),
    TreeSelected: ($) => $.model,
    Resized: ($, { size }) => ({ ...$.model, size }),
    Slid: ($, { index }) => ({ ...$.model, slide: index }),
    Dismissed: ($) => $.model
  },
  view: (h, model) =>
    h.main.children(
      CommandPalette(h, {
        key: "palette",
        open: model.open,
        query: model.query,
        commands: [
          { value: "download", label: "Download" },
          { value: "refund", label: "Refund", disabled: true }
        ],
        onOpenChange: (open) => Msg.Opened({ open }),
        onQuery: (query) => Msg.Queried({ query }),
        onRun: (value) => Msg.Ran({ value })
      }),
      Sidebar(h, {
        label: "Main",
        collapsed: model.collapsed,
        onToggle: Msg.Toggled(),
        groups: [{ items: [{ id: "docs", label: "Docs", href: "/docs", badge: "3" }] }]
      }),
      TreeView(h, {
        key: "files",
        props: { id: "files", label: "Files", nodes, expanded: model.expanded },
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
        count: 2,
        index: model.slide,
        onIndex: (index) => Msg.Slid({ index }),
        slide: (index) => h.p.children(`Picture ${index + 1}`)
      }),
      TableOfContents(h, { active: "b", items: [{ id: "a", label: "A" }, { id: "b", label: "B", level: 3 }] }),
      AppShell(h, { mainElement: "div", mainId: "shell-main", sidebar: h.p.children("Side"), children: h.p.children("Page") }),
      CopyButton(h, { key: "copy-words", props: { text: "INV-1", label: "Copy the number", showLabel: true, variant: "default" } }),
      CopyButton(h, { key: "copy-icon", props: { text: "INV-2", label: "Copy the code" } }),
      Banner(h, { title: "Trial ending", onDismiss: () => Msg.Dismissed() }),
      h.output.attrs({ "data-ran": model.ran, "data-expanded": model.expanded.join(",") })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(
    mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer()), Effect.provide(TestClock.layer())) as Effect.Effect<void>
  )

const output = Locator.tag("output")
const search = Locator.attr("role", "combobox")
const treeitem = (id: string) => Locator.and(Locator.attr("role", "treeitem"), Locator.attr("data-node", id))

describe("TreeView", () => {
  test("a treeitem holds only its own row: its open group sits beside it and is owned with aria-owns", () =>
    play((p) =>
      Effect.gen(function*() {
        // Nothing nested inside a treeitem, so its visible text is its name (WCAG 2.5.3).
        yield* p.expect(Locator.inside(Locator.attr("role", "treeitem"), Locator.attr("role", "group"))).toHaveCount(0)
        yield* p.expect(Locator.inside(Locator.attr("role", "treeitem"), Locator.attr("role", "treeitem"))).toHaveCount(0)
        yield* p.expect(treeitem("src")).toHaveAttribute("aria-owns", "files-src-group")
        yield* p.expect(Locator.and(Locator.attr("role", "group"), Locator.attr("id", "files-src-group"))).toHaveCount(1)
        yield* p.expect(treeitem("src")).toHaveAttribute("aria-labelledby", "files-src-label")
        yield* p.expect(Locator.attr("id", "files-src-label")).toHaveText("src")
        yield* p.expect(Locator.and(treeitem("readme"), Locator.attr("aria-owns"))).toHaveCount(0)
        // The li around each row has no role of its own.
        yield* p.expect(Locator.and(Locator.tag("li"), Locator.attr("role", "none"))).toHaveCount(4)
      })
    ))

  test("states each node's level, its position and how many siblings it has", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(treeitem("src")).toHaveAttribute("aria-setsize", "2")
        yield* p.expect(treeitem("src")).toHaveAttribute("aria-posinset", "1")
        yield* p.expect(treeitem("readme")).toHaveAttribute("aria-posinset", "2")
        yield* p.expect(treeitem("index")).toHaveAttribute("aria-level", "2")
        yield* p.expect(treeitem("index")).toHaveAttribute("aria-posinset", "2")
        yield* p.expect(treeitem("index")).toHaveAttribute("aria-setsize", "2")
      })
    ))

  test("still moves and opens with the keys, and closing drops the ownership", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.focus(treeitem("src"))
        yield* p.keydown(treeitem("src"), "ArrowDown")
        yield* p.expect(treeitem("ui")).toBeFocused()
        yield* p.keydown(treeitem("ui"), "ArrowLeft")
        yield* p.expect(treeitem("src")).toBeFocused()
        yield* p.keydown(treeitem("src"), "ArrowLeft")
        yield* p.expect(output).toHaveAttribute("data-expanded", "")
        yield* p.expect(Locator.and(treeitem("src"), Locator.attr("aria-owns"))).toHaveCount(0)
      })
    ))

  test("pads the row's end with a logical class, so right to left keeps it", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(treeitem("src"), Locator.className("pe-2"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("role", "treeitem"), Locator.className("pr-2"))).toHaveCount(0)
      })
    ))
})

describe("CommandPalette", () => {
  test("the arrow keys highlight a disabled command, but Enter doesn't run it", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.focus(search)
        yield* p.keydown(search, "ArrowDown")
        yield* p.expect(Locator.and(Locator.attr("role", "option"), Locator.attr("data-highlighted"))).toHaveText("Refund")
        yield* p.expect(Locator.and(Locator.attr("role", "option"), Locator.attr("aria-disabled", "true"))).toHaveText("Refund")
        yield* p.keydown(search, "Enter")
        yield* p.expect(output).toHaveAttribute("data-ran", "")
      })
    ))

  test("Space doesn't run the highlighted command", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.focus(search)
        yield* p.keydown(search, " ")
        // The palette leaves Space to type a space: no message.
        yield* p.expectIgnored()
        yield* p.expect(output).toHaveAttribute("data-ran", "")
        yield* p.keydown(search, "Enter")
        yield* p.expect(output).toHaveAttribute("data-ran", "download")
      })
    ))

  test("the empty message drops its padding while commands match, so no gap is left under the list", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.className("empty:p-0")).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.className("empty:p-0"), Locator.text("No commands found."))).toHaveCount(0)
      })
    ))
})

describe("Sidebar", () => {
  test("draws its edge, badge dot and focus label on the logical side, and the link's outline inside it", () =>
    play((p) =>
      Effect.gen(function*() {
        const nav = HtmlLocator.role("navigation", { name: "Main" })
        yield* p.expect(Locator.and(nav, Locator.className("border-e"))).toHaveCount(1)
        // The nav is the focus labels' containing block, so they move with it as the page scrolls.
        yield* p.expect(Locator.and(nav, Locator.className("contain-layout"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("data-badge-dot"), Locator.className("end-2.5"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("data-focus-label"), Locator.className("rtl:-translate-x-[calc(50%+28px)]")))
          .toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("data-item", "docs"), Locator.className("focus-visible:-outline-offset-2")))
          .toHaveCount(1)
      })
    ))
})

describe("ResizablePanels", () => {
  test("the bar points at the panel it sizes with aria-controls", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("separator", { name: "Resize the panels" })).toHaveAttribute("aria-controls", "resizable-split-first")
        yield* p.expect(Locator.attr("id", "resizable-split-first")).toHaveText("Left")
      })
    ))
})

describe("Carousel", () => {
  test("its arrows turn round right to left", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(
          Locator.inside(HtmlLocator.role("button", { name: "Next slide" }), Locator.and(Locator.tag("svg"), Locator.className("rtl:-scale-x-100")))
        ).toHaveCount(1)
      })
    ))
})

describe("TableOfContents and AppShell", () => {
  test("use logical sides, so a right-to-left page mirrors them", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.tag("ul"), Locator.className("border-s"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("aria-current", "location"), Locator.className("ps-6"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("href", "#shell-main"), Locator.className("focus:start-2"))).toHaveCount(1)
        yield* p.expect(Locator.className("@2xl:border-e")).toHaveCount(1)
      })
    ))
})

describe("CopyButton", () => {
  test("with its label shown, the words are its name, so the name says Copied while it shows", () =>
    play((p) =>
      Effect.gen(function*() {
        const words = Locator.and(Locator.tag("button"), Locator.text("Copy the number"))
        yield* p.expect(Locator.and(words, Locator.attr("aria-label"))).toHaveCount(0)
        yield* p.expect(HtmlLocator.role("button", { name: "Copy the number" })).toHaveCount(1)
        yield* p.click(HtmlLocator.role("button", { name: "Copy the number" }))
        yield* p.expect(HtmlLocator.role("button", { name: "Copied" })).toHaveCount(1)
        // A filled button keeps its own text colour: the done colour falls short of 4.5:1 on it.
        yield* p.expect(Locator.and(Locator.attr("data-result", "copied"), Locator.className("text-agent-done"))).toHaveCount(0)
        yield* TestClock.adjust("2 seconds")
        yield* p.expect(HtmlLocator.role("button", { name: "Copy the number" })).toHaveCount(1)
      })
    ))

  test("icon only, it keeps its label as its name and takes the done colour", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("button", { name: "Copy the code" })).toHaveAttribute("aria-label", "Copy the code")
        yield* p.click(HtmlLocator.role("button", { name: "Copy the code" }))
        yield* p.expect(Locator.and(Locator.attr("data-result", "copied"), Locator.className("text-agent-done"))).toHaveCount(1)
      })
    ))
})

describe("Banner", () => {
  test("pulls its close button to the logical end, and gives its text a basis so the actions wrap under it", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(HtmlLocator.role("button", { name: "Dismiss: Trial ending" }), Locator.className("-me-2"))).toHaveCount(1)
        yield* p.expect(Locator.className("flex-[1_1_14rem]")).toHaveCount(1)
      })
    ))
})
