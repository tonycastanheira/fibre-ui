// The dev page for the components effectcn lacks: /components.html.
import "./app.css"
import { Effect, Layer, Schema } from "effect"
import { Command, UiSchema, type View } from "effect/ui"
import { BrowserHost, Html, HtmlCommand } from "effect/ui/html"
import { Theme } from "fibre-ui"
import { InlineEdit, inlineEditRefs } from "#ui/inline-edit"
import { ShortcutList } from "#ui/shortcut-list"
import { SortableList } from "#ui/sortable-list"
import { StatCard } from "#ui/stat-card"
import { TagInput } from "#ui/tag-input"
import { buttonVariants } from "#ui/button"
import { Carousel } from "#ui/carousel"
import { Chart } from "#ui/chart"
import { CommandPalette } from "#ui/command-palette"
import { ResizablePanels } from "#ui/resizable-panels"
import { Sidebar } from "#ui/sidebar"
import { TreeView } from "#ui/tree-view"

const style = document.createElement("style")
style.textContent = Theme.toCss({ theme: Theme.fibre, isDefault: true })
document.head.append(style)

const Msg = UiSchema.TaggedEnum({
  Reordered: { from: Schema.Number, to: Schema.Number },
  Drafted: { value: Schema.String },
  Added: { tag: Schema.String },
  Removed: { tag: Schema.String },
  Edit: {},
  TitleDrafted: { value: Schema.String },
  Save: {},
  Cancel: {},
  Opened: { open: Schema.Boolean },
  Queried: { query: Schema.String },
  Ran: { value: Schema.String },
  Collapsed: {},
  TreeToggled: { id: Schema.String, expanded: Schema.Boolean },
  TreeSelected: { id: Schema.String },
  Resized: { size: Schema.Number },
  Slid: { index: Schema.Number }
})

const files = [
  { id: "src", label: "src" },
  { id: "ui", label: "ui", parent: "src" },
  { id: "button", label: "button.ts", parent: "ui" },
  { id: "tree", label: "tree-view.ts", parent: "ui" },
  { id: "index", label: "index.ts", parent: "src" },
  { id: "test", label: "test" },
  { id: "tree-test", label: "tree.test.ts", parent: "test" },
  { id: "readme", label: "README.md" }
]

const Row = Schema.Struct({ id: Schema.String, label: Schema.String })

const Page = Html.component({
  name: "Components",
  model: Schema.Struct({
    rows: Schema.Array(Row),
    tags: Schema.Array(Schema.String),
    draft: Schema.String,
    title: Schema.String,
    editing: Schema.Boolean,
    titleDraft: Schema.String,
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
  init: () => ({
    rows: ["Theme builder", "Command palette", "Docs site", "First release", "Charts"].map((label, index) => ({ id: `r${index}`, label })),
    tags: ["effect", "design-system"],
    draft: "",
    title: "Fibre UI roadmap",
    editing: false,
    titleDraft: "",
    open: false,
    query: "",
    ran: "",
    collapsed: false,
    expanded: ["src"],
    size: 55,
    slide: 0
  }),
  update: {
    Opened: ($, { open }) => ({ ...$.model, open }),
    Queried: ($, { query }) => ({ ...$.model, query }),
    Ran: ($, { value }) => ({ ...$.model, ran: value, open: false }),
    Collapsed: ($) => ({ ...$.model, collapsed: !$.model.collapsed }),
    TreeToggled: ($, { expanded, id }) => ({
      ...$.model,
      expanded: expanded ? [...$.model.expanded, id] : $.model.expanded.filter((each) => each !== id)
    }),
    TreeSelected: ($, { id }) => ({ ...$.model, selected: id }),
    Resized: ($, { size }) => ({ ...$.model, size }),
    Slid: ($, { index }) => ({ ...$.model, slide: index }),
    Reordered: ($, { from, to }) => {
      const rows = [...$.model.rows]
      rows.splice(to, 0, ...rows.splice(from, 1))
      return { ...$.model, rows }
    },
    Drafted: ($, { value }) => ({ ...$.model, draft: value }),
    Added: ($, { tag }) => ({ ...$.model, tags: [...$.model.tags, tag], draft: "" }),
    Removed: ($, { tag }) => ({ ...$.model, tags: $.model.tags.filter((each) => each !== tag) }),
    Edit: ($) =>
      $.set({ ...$.model, editing: true, titleDraft: $.model.title })
        .run(HtmlCommand.Focus.make({ ref: inlineEditRefs("title").field }).pipe(Command.asNoop))
        .run(HtmlCommand.Select.make({ ref: inlineEditRefs("title").field }).pipe(Command.asNoop)),
    TitleDrafted: ($, { value }) => ({ ...$.model, titleDraft: value }),
    Save: ($) =>
      !$.model.editing ? $.model : $.set({
        ...$.model,
        editing: false,
        title: $.model.titleDraft.trim() === "" ? $.model.title : $.model.titleDraft.trim()
      }).run(HtmlCommand.Focus.make({ ref: inlineEditRefs("title").trigger }).pipe(Command.asNoop)),
    Cancel: ($) =>
      $.set({ ...$.model, editing: false })
        .run(HtmlCommand.Focus.make({ ref: inlineEditRefs("title").trigger }).pipe(Command.asNoop))
  },
  view: (h, model) => {
    const section = (title: string, ...children: ReadonlyArray<View.Content<typeof Msg.Type>>) =>
      h.section.class("grid content-start gap-3 rounded-lg border bg-card p-5").children(
        h.h2.class("m-0 text-sm font-semibold").children(title),
        ...children
      )
    return h.div.class("mx-auto grid max-w-5xl gap-4 p-6 font-sans md:grid-cols-2").children(
      h.div.class("md:col-span-2").children(
        InlineEdit(h, {
          key: "title",
          label: "Title",
          value: model.title,
          editing: model.editing,
          draft: model.titleDraft,
          onEdit: Msg.Edit(),
          onDraft: (value) => Msg.TitleDrafted({ value }),
          onSave: Msg.Save(),
          onCancel: Msg.Cancel(),
          class: "text-2xl font-semibold"
        })
      ),
      h.div.class("grid grid-cols-3 gap-3 md:col-span-2").children(
        StatCard(h, { label: "Components", value: "16", change: "+5", trend: "up", period: "this week" }),
        StatCard(h, { label: "Open issues", value: "4", change: "-2", trend: "down", good: "down", period: "this week" }),
        StatCard(h, { label: "Bundle", value: "38 kB", change: "0", trend: "flat" })
      ),
      section("Priorities", SortableList(h, {
        key: "priorities",
        label: "Priorities",
        rows: model.rows,
        onReorder: ({ from, to }) => Msg.Reordered({ from, to })
      })),
      section(
        "Tags",
        TagInput(h, {
          label: "Tags",
          tags: model.tags,
          draft: model.draft,
          onDraft: (value) => Msg.Drafted({ value }),
          onAdd: (tag) => Msg.Added({ tag }),
          onRemove: (tag) => Msg.Removed({ tag })
        }),
        ShortcutList(h, {
          groups: [
            { title: "General", shortcuts: [{ action: "Search", keys: ["Mod", "K"] }, { action: "Shortcuts", keys: ["?"] }] },
            { title: "Chat", shortcuts: [{ action: "New line", keys: ["Shift", "Enter"] }, { action: "Stop", keys: ["Esc"] }] }
          ]
        })
      ),
      section(
        "Command palette",
        h.div.class("flex items-center gap-3").children(
          h.button.class(buttonVariants({ variant: "outline" })).attr("type", "button").on("click", Msg.Opened({ open: true }))
            .children("Open the palette"),
          h.span.class("text-muted-foreground").attr("data-ran", model.ran).children(model.ran === "" ? "" : `Ran: ${model.ran}`)
        ),
        CommandPalette(h, {
          key: "palette",
          open: model.open,
          query: model.query,
          commands: [
            { value: "new", label: "New file", group: "File", keys: ["⌘", "N"] },
            { value: "open", label: "Open file", group: "File", keys: ["⌘", "O"] },
            { value: "save", label: "Save", group: "File", keys: ["⌘", "S"] },
            { value: "theme", label: "Toggle dark mode", group: "View" },
            { value: "sidebar", label: "Collapse the sidebar", group: "View" }
          ],
          onOpenChange: (open) => Msg.Opened({ open }),
          onQuery: (query) => Msg.Queried({ query }),
          onRun: (value) => Msg.Ran({ value })
        })
      ),
      section("Carousel", Carousel(h, {
        label: "Screenshots",
        count: 4,
        index: model.slide,
        onIndex: (index) => Msg.Slid({ index }),
        slide: (index) =>
          h.div.class("grid h-32 place-items-center bg-muted text-lg font-semibold").style({ background: `var(--chart-${index + 1})`, color: "white" })
            .children(`Slide ${index + 1}`)
      })),
      h.div.class("md:col-span-2 h-80 overflow-hidden rounded-lg border bg-card").children(
        ResizablePanels(h, {
          key: "split",
          label: "Resize the file tree",
          size: model.size,
          onResize: (size) => Msg.Resized({ size }),
          first: h.div.class("flex h-full").children(
            Sidebar(h, {
              label: "Main",
              collapsed: model.collapsed,
              onToggle: Msg.Collapsed(),
              current: "files",
              header: h.span.children("Fibre"),
              groups: [{
                title: "Workspace",
                items: [
                  { id: "home", label: "Home", href: "#home", icon: h.svg.attrs({ viewBox: "0 0 16 16" }).children(h.path.attrs({ d: "M2.5 7.5L8 3l5.5 4.5V13h-11z", fill: "none", stroke: "currentColor", "stroke-width": "1.5" })) },
                  { id: "files", label: "Files", href: "#files", badge: "8", icon: h.svg.attrs({ viewBox: "0 0 16 16" }).children(h.path.attrs({ d: "M2.5 4h4l1.5 1.5h5.5V12.5h-11z", fill: "none", stroke: "currentColor", "stroke-width": "1.5" })) }
                ]
              }],
              class: "border-r-0"
            }),
            h.div.class("min-w-0 flex-1 overflow-auto border-l p-2").children(
              TreeView(h, {
                key: "files",
                props: { id: "files", label: "Files", nodes: files, expanded: model.expanded, ...(model.selected === undefined ? {} : { selected: model.selected }) },
                onEmit: {
                  Toggled: ({ expanded, id }) => Msg.TreeToggled({ id, expanded }),
                  Selected: ({ id }) => Msg.TreeSelected({ id })
                }
              })
            )
          ),
          second: h.div.class("p-4 text-muted-foreground").children(
            model.selected === undefined ? "Select a file." : `Selected: ${files.find((file) => file.id === model.selected)?.label}`
          )
        })
      ),
      h.div.class("grid gap-4 md:col-span-2 md:grid-cols-2").children(
        Chart(h, {
          title: "Weekly downloads",
          summary: "npm downloads rose every week; JSR grew more slowly.",
          kind: "bar",
          series: [{ key: "npm", label: "npm" }, { key: "jsr", label: "JSR" }],
          data: ["W1", "W2", "W3", "W4", "W5"].map((label, index) => ({ label, values: { npm: 120 + index * 45, jsr: 30 + index * 12 } }))
        }),
        Chart(h, {
          title: "Components",
          summary: "Fibre UI went from 3 components to 22 in a week.",
          kind: "line",
          series: [{ key: "fibre", label: "Fibre UI" }, { key: "agent", label: "Agent blocks" }, { key: "tests", label: "Tests ÷ 10" }],
          data: [
            { label: "Mon", values: { fibre: 3, agent: 0, tests: 1.9 } },
            { label: "Tue", values: { fibre: 5, agent: 0, tests: 6.3 } },
            { label: "Wed", values: { fibre: 11, agent: 6, tests: 8.8 } },
            { label: "Thu", values: { fibre: 16, agent: 6, tests: 10.2 } },
            { label: "Fri", values: { fibre: 22, agent: 6, tests: 12.2 } }
          ]
        })
      )
    )
  }
})

Effect.runFork(Layer.launch(BrowserHost.mount(Page, {}, document.getElementById("app")!)))
