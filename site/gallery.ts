// The components gallery: every Fibre UI component, live, with the command
// that installs it.
import { Effect, Layer, Schema } from "effect"
import { Command, UiSchema, type View } from "effect/ui"
import { BrowserHost, Html, HtmlCommand } from "effect/ui/html"
import { AgentStatus } from "#ui/agent-status"
import { Attachments } from "#ui/attachments"
import { Markdown } from "#ui/markdown"
import { MessageActions } from "#ui/message-actions"
import { Plan } from "#ui/plan"
import { RunNotice } from "#ui/run-notice"
import { Shimmer } from "#ui/shimmer"
import { Sources } from "#ui/sources"
import { Suggestions } from "#ui/suggestions"
import { ApprovalRequest } from "#ui/approval-request"
import { buttonVariants } from "#ui/button"
import { Carousel } from "#ui/carousel"
import { Chart } from "#ui/chart"
import { CodeBlock } from "#ui/code-block"
import { CommandPalette } from "#ui/command-palette"
import { CopyButton } from "#ui/copy-button"
import { InlineEdit, inlineEditRefs } from "#ui/inline-edit"
import { Reasoning } from "#ui/reasoning"
import { ResizablePanels } from "#ui/resizable-panels"
import { ShortcutList } from "#ui/shortcut-list"
import { Sidebar } from "#ui/sidebar"
import { SortableList } from "#ui/sortable-list"
import { StatCard } from "#ui/stat-card"
import { TagInput } from "#ui/tag-input"
import { ToolCall } from "#ui/tool-call"
import { TreeView } from "#ui/tree-view"
import { cn } from "#lib/cn"
import { Eyebrow, page, sectionTitle } from "./shell.ts"

// The gallery's sections, in the order of the contents list.
const groups = [
  { id: "agent", title: "Agent" },
  { id: "navigation", title: "Navigation" },
  { id: "editing", title: "Forms and editing" },
  { id: "data", title: "Data display" },
  { id: "layout", title: "Layout" }
] as const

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
  Slid: { index: Schema.Number },
  Rated: { feedback: Schema.optionalKey(Schema.Literals(["good", "bad"])) }
})

const gallerySources = [
  { id: "md", title: "Markdown and MarkdownParser", url: "https://effect.website", site: "Effect UI", snippet: "CommonMark without raw HTML, plus GFM tables, strikethrough and task lists." },
  { id: "gfm", title: "GitHub Flavored Markdown", url: "https://github.github.com/gfm/", site: "GitHub", snippet: "Tables, task list items and strikethrough." }
]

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
    slide: Schema.Number,
    feedback: Schema.optionalKey(Schema.Literals(["good", "bad"]))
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
    size: 50,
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
    Rated: ($, { feedback }) => {
      const { feedback: _, ...rest } = $.model
      return feedback === undefined ? rest : { ...rest, feedback }
    },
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
    type Content = View.Content<typeof Msg.Type>
    const demo = (options: {
      readonly name: string
      readonly title: string
      readonly about: string
      readonly wide?: boolean
      readonly children: ReadonlyArray<Content>
    }) =>
      h.section
        .class(cn("grid content-start border bg-background", options.wide === true ? "xl:col-span-2" : ""))
        .attrs({ id: options.name, "aria-labelledby": `${options.name}-title` })
        .children(
          h.div.class("flex flex-wrap items-start justify-between gap-3 border-b bg-card px-4 py-3").children(
            h.div.class("grid min-w-0 flex-1 gap-1").children(
              h.h3.class("m-0 font-mono text-[13px] font-semibold tracking-[0.08em] uppercase").attr("id", `${options.name}-title`)
                .children(options.title),
              h.p.class("m-0 text-[13px] text-pretty text-muted-foreground").children(options.about)
            ),
            h.div.class("flex items-center gap-1 rounded-md border bg-background py-0.5 pr-0.5 pl-2.5").children(
              h.code.class("font-mono text-[11px]").children(`@fibre/${options.name}`),
              CopyButton(h, {
                key: `copy-${options.name}`,
                props: { text: `bunx shadcn@latest add @fibre/${options.name}`, label: `Copy the command that adds ${options.title}`, size: "icon-sm", variant: "ghost" }
              })
            )
          ),
          h.div.class("grid content-start gap-3 p-5").children(...options.children)
        )
    const group = (id: (typeof groups)[number]["id"], about: string, ...children: ReadonlyArray<Content>) =>
      h.section.class("border-b px-5 py-14 last:border-b-0 sm:px-10").attr("aria-labelledby", id).children(
        Eyebrow(h).children(`// ${String(groups.findIndex((g) => g.id === id) + 1).padStart(2, "0")}`),
        h.h2.class(sectionTitle).attr("id", id).children(groups.find((g) => g.id === id)!.title),
        h.p.class("m-0 mt-4 max-w-2xl text-[15px] text-pretty text-muted-foreground").children(about),
        h.div.class("mt-10 grid gap-4 xl:grid-cols-2").children(...children)
      )
    const icon = (d: string) =>
      h.svg.attrs({ viewBox: "0 0 16 16" }).children(h.path.attrs({ d, fill: "none", stroke: "currentColor", "stroke-width": "1.5" }))
    const call = (state: "running" | "done" | "denied", result?: unknown) => ({
      _tag: "ToolCall" as const,
      id: `call-${state}`,
      name: state === "denied" ? "send_email" : "search_docs",
      args: state === "denied" ? '{"to":"team@example.com","subject":"Scrolling notes"}' : '{"query":"virtual scrolling"}',
      state,
      ...(result === undefined ? {} : { result })
    })
    return page(h, {
      page: "components",
      content: [
        h.section.class("relative border-b px-5 pt-16 pb-12 sm:px-10 lg:pt-20").children(
          h.div.class("grid-lines pointer-events-none absolute inset-0").attr("aria-hidden", "true"),
          h.div.class("relative").children(
            Eyebrow(h).children("// Components"),
            h.h1.class("m-0 mt-4 max-w-2xl text-4xl font-bold tracking-tight text-balance sm:text-[48px] sm:leading-[1.1]").children(
              "30 components, live"
            ),
            h.p.class("m-0 mt-5 max-w-2xl text-lg text-pretty text-muted-foreground").children(
              "What Fibre UI adds to effectcn's components. Each installs as source with the shadcn CLI, and works " +
                "with the keyboard and a screen reader. The chat ones also run together in the home page's agent."
            )
          )
        ),
        h.div.class("lg:grid lg:grid-cols-[13rem_1fr]").children(
          h.aside.class("border-b px-5 py-6 lg:border-r lg:border-b-0 lg:px-4").children(
            h.nav.attr("aria-label", "Sections").class("lg:sticky lg:top-24").children(
              Eyebrow(h, { class: "px-3" }).children("// On this page"),
              h.ul.class("m-0 mt-3 flex list-none flex-wrap gap-0.5 p-0 lg:grid").children(
                ...groups.map(({ id, title }) =>
                  h.li.key(id).children(
                    h.a.attr("href", `#${id}`).class(
                      "block rounded-md px-3 py-1.5 text-sm text-muted-foreground no-underline hover:bg-accent hover:text-foreground"
                    ).children(title)
                  )
                )
              )
            )
          ),
        h.div.class("min-w-0").children(
          group(
            "agent",
            "Blocks that draw Run, the model Fibre UI folds effect/ai's AG-UI events into. The message list, chat " +
              "message, composer, announcer and activity log run together in the home page's chat.",
            demo({
              name: "agent-status",
              title: "Agent status",
              about: "Where a run, a tool call or a step stands, in a colour, an icon and a word.",
              children: [
                h.div.class("flex flex-wrap gap-2").children(
                  ...(["working", "waiting", "done", "failed"] as const).map((state) => AgentStatus(h, { state }))
                )
              ]
            }),
            demo({
              name: "markdown",
              title: "Markdown",
              about: "A model's reply, with no raw HTML and safe links only. [1] in the text cites the first source.",
              wide: true,
              children: [
                Markdown(h, {
                  key: "gallery-md",
                  sources: gallerySources,
                  source: "Fibre UI renders a reply's **Markdown** as it streams [1]:\n\n- lists, *emphasis* and `code`\n- tables and task lists [2]\n\n```ts\nMarkdown(h, { key, source: message.text, sources })\n```"
                }),
                Sources(h, { sources: gallerySources })
              ]
            }),
            demo({
              name: "plan",
              title: "Plan",
              about: "The agent's plan as a checklist that fills in as it works.",
              children: [
                Plan(h, {
                  title: "Plan",
                  tasks: [
                    { id: "read", label: "Read the request", state: "done" },
                    { id: "search", label: "Search the docs", state: "done", detail: "3 pages found" },
                    { id: "write", label: "Write the summary", state: "working" },
                    { id: "email", label: "Email the team", state: "pending" }
                  ]
                })
              ]
            }),
            demo({
              name: "suggestions",
              title: "Suggestions",
              about: "Prompts to start from, or to follow a reply with.",
              children: [
                Suggestions(h, {
                  label: "Suggested prompts",
                  items: [{ value: "Summarise the docs" }, { value: "Draft an email" }, { value: "What changed this week?" }],
                  onPick: (value) => Msg.Ran({ value })
                }),
                h.p.class("m-0 text-[13px] text-muted-foreground").children(model.ran === "" ? "" : `Picked: ${model.ran}`)
              ]
            }),
            demo({
              name: "message-actions",
              title: "Message actions",
              about: "Copy a reply, ask again, or say whether it helped.",
              children: [
                h.p.class("m-0 text-[14px]").children("The docs cover VirtualList and its measuring."),
                MessageActions(h, {
                  key: "gallery-actions",
                  text: "The docs cover VirtualList and its measuring.",
                  onRegenerate: Msg.Ran({ value: "regenerate" }),
                  ...(model.feedback === undefined ? {} : { feedback: model.feedback }),
                  onFeedback: (feedback) => Msg.Rated(feedback === undefined ? {} : { feedback })
                })
              ]
            }),
            demo({
              name: "shimmer",
              title: "Shimmer",
              about: "Before the first word arrives. Plain text with reduced motion.",
              children: [Shimmer(h, { text: "Thinking…" })]
            }),
            demo({
              name: "run-notice",
              title: "Run notice",
              about: "A run that failed or stopped, in the conversation, with a retry.",
              children: [
                RunNotice(h, {
                  notice: { kind: "error", title: "Something went wrong", description: "The model is busy right now." },
                  onRetry: Msg.Ran({ value: "retry" })
                }),
                RunNotice(h, { notice: { kind: "stopped", title: "Stopped" } })
              ]
            }),
            demo({
              name: "attachments",
              title: "Attachments",
              about: "Files on a message: kind, size, upload progress, and a button to remove each.",
              children: [
                Attachments(h, {
                  items: [
                    { id: "a", name: "quarterly-notes.pdf", size: 250000, state: "uploading", progress: 0.6 },
                    { id: "b", name: "chart.png", size: 48000, type: "image/png", state: "ready" },
                    { id: "c", name: "budget.xlsx", size: 12000, state: "failed" }
                  ],
                  onRemove: (id) => Msg.Ran({ value: `remove ${id}` })
                })
              ]
            }),
            demo({
              name: "reasoning",
              title: "Reasoning",
              about: "What the model thought, folded away once it's done.",
              children: [
                Reasoning(h, {
                  reasoning: {
                    _tag: "Reasoning",
                    id: "thought",
                    streaming: false,
                    text: "The user wants a summary. The scrolling docs cover VirtualList and its measuring, so search those first."
                  }
                })
              ]
            }),
            demo({
              name: "tool-call",
              title: "Tool call",
              about: "A call the agent makes: its name, state, arguments and result.",
              children: [
                ToolCall(h, { call: call("running") }),
                ToolCall(h, { call: call("done", { hits: 3, top: "VirtualList" }) }),
                ToolCall(h, { call: call("denied") })
              ]
            }),
            demo({
              name: "approval-request",
              title: "Approval request",
              about: "The agent paused for you. Approve or deny, with a reason it can read.",
              children: [
                ApprovalRequest(h, {
                  interrupt: { id: "gallery", reason: "tool_call", message: "Send this email to the team?", toolCallId: "call-denied" },
                  call: call("denied"),
                  onApprove: Msg.Ran({ value: "approved" }),
                  onDeny: Msg.Ran({ value: "denied" })
                })
              ]
            }),
            demo({
              name: "code-block",
              title: "Code block",
              about: "Code with a title and a copy button, for answers and docs.",
              wide: true,
              children: [
                CodeBlock(h, {
                  key: "sample",
                  title: "chat.ts",
                  language: "ts",
                  code: 'const { run, resume } = Run.answer(model.run, { interruptId, approved: true })\nyield* agent.resume(resume)'
                })
              ]
            })
          ),
          group(
            "navigation",
            "Moving around an app: by keyboard, by search, and down the side.",
            demo({
              name: "command-palette",
              title: "Command palette",
              about: "Search the app's commands in a dialog. Type, use the arrows, press Enter.",
              children: [
                h.div.class("flex items-center gap-3").children(
                  h.button.class(buttonVariants({ variant: "outline" })).attr("type", "button").on("click", Msg.Opened({ open: true }))
                    .children("Open the palette"),
                  h.span.class("text-[13px] text-muted-foreground").attr("data-ran", model.ran).children(model.ran === "" ? "" : `Ran: ${model.ran}`)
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
              ]
            }),
            demo({
              name: "shortcut-list",
              title: "Shortcut list",
              about: "An app's shortcuts in groups: ⌘ on a Mac, Ctrl elsewhere.",
              children: [
                ShortcutList(h, {
                  groups: [
                    { title: "General", shortcuts: [{ action: "Search", keys: ["Mod", "K"] }, { action: "Shortcuts", keys: ["?"] }] },
                    { title: "Chat", shortcuts: [{ action: "New line", keys: ["Shift", "Enter"] }, { action: "Stop", keys: ["Esc"] }] }
                  ]
                })
              ]
            }),
            demo({
              name: "sidebar",
              title: "Sidebar",
              about: "The app's navigation down the side. It collapses to icons and keeps each link's name.",
              children: [
                h.div.class("flex h-56 overflow-hidden rounded-md border").children(
                  Sidebar(h, {
                    label: "Main",
                    collapsed: model.collapsed,
                    onToggle: Msg.Collapsed(),
                    current: "files",
                    header: h.span.children("Workspace"),
                    groups: [{
                      title: "Project",
                      items: [
                        { id: "home", label: "Home", href: "#sidebar", icon: icon("M2.5 7.5L8 3l5.5 4.5V13h-11z") },
                        { id: "files", label: "Files", href: "#sidebar", badge: "8", icon: icon("M2.5 4h4l1.5 1.5h5.5V12.5h-11z") }
                      ]
                    }]
                  }),
                  h.div.class("flex-1 p-4 text-[13px] text-muted-foreground").children("Page content")
                )
              ]
            }),
            demo({
              name: "tree-view",
              title: "Tree view",
              about: "Nested nodes such as files. Arrows move, Right opens, Left closes, Enter selects.",
              children: [
                TreeView(h, {
                  key: "files",
                  props: { id: "files", label: "Files", nodes: files, expanded: model.expanded, ...(model.selected === undefined ? {} : { selected: model.selected }) },
                  onEmit: {
                    Toggled: ({ expanded, id }) => Msg.TreeToggled({ id, expanded }),
                    Selected: ({ id }) => Msg.TreeSelected({ id })
                  }
                }),
                h.p.class("m-0 text-[13px] text-muted-foreground").children(
                  model.selected === undefined ? "Nothing selected." : `Selected: ${files.find((file) => file.id === model.selected)?.label}`
                )
              ]
            })
          ),
          group(
            "editing",
            "Changing things in place, without a separate form.",
            demo({
              name: "inline-edit",
              title: "Inline edit",
              about: "A value that turns into a field. Enter saves, Escape puts it back.",
              children: [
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
                  class: "text-lg font-semibold"
                })
              ]
            }),
            demo({
              name: "tag-input",
              title: "Tag input",
              about: "Type a tag and press Enter or a comma. Backspace removes the last.",
              children: [
                TagInput(h, {
                  label: "Tags",
                  tags: model.tags,
                  draft: model.draft,
                  onDraft: (value) => Msg.Drafted({ value }),
                  onAdd: (tag) => Msg.Added({ tag }),
                  onRemove: (tag) => Msg.Removed({ tag })
                })
              ]
            }),
            demo({
              name: "sortable-list",
              title: "Sortable list",
              about: "Drag a row, or press Space on its handle and use the arrows. A line shows where it lands.",
              wide: true,
              children: [
                SortableList(h, {
                  key: "priorities",
                  label: "Priorities",
                  rows: model.rows,
                  onReorder: ({ from, to }) => Msg.Reordered({ from, to })
                })
              ]
            })
          ),
          group(
            "data",
            "Numbers people can read at a glance, and check in a table.",
            demo({
              name: "stat-card",
              title: "Stat card",
              about: "One number, what it changed by, and whether that's good.",
              wide: true,
              children: [
                h.div.class("grid gap-3 sm:grid-cols-3").children(
                  StatCard(h, { label: "Components", value: "30", change: "+8", trend: "up", period: "this week" }),
                  StatCard(h, { label: "Open issues", value: "4", change: "-2", trend: "down", good: "down", period: "this week" }),
                  StatCard(h, { label: "Bundle", value: "38 kB", change: "0", trend: "flat" })
                )
              ]
            }),
            demo({
              name: "chart",
              title: "Bar chart",
              about: "Series in the theme's chart colours, with a legend and the numbers behind it.",
              children: [
                Chart(h, {
                  title: "Weekly downloads",
                  summary: "npm downloads rose every week; JSR grew more slowly.",
                  kind: "bar",
                  series: [{ key: "npm", label: "npm" }, { key: "jsr", label: "JSR" }],
                  data: ["W1", "W2", "W3", "W4", "W5"].map((label, index) => ({ label, values: { npm: 120 + index * 45, jsr: 30 + index * 12 } }))
                })
              ]
            }),
            h.section.class("grid content-start gap-3").attr("aria-label", "Line chart").children(
              h.div.class("grid gap-1").children(
                h.h3.class("m-0 text-sm font-semibold").children("Line chart"),
                h.p.class("m-0 text-[13px] text-muted-foreground").children("The same component: each line marks its points with its own shape.")
              ),
              h.div.class("rounded-lg border bg-card p-5").children(
                Chart(h, {
                  title: "Components",
                  summary: "Fibre UI went from 3 components to 30 in a week.",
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
          ),
          group(
            "layout",
            "Arranging a page: side by side, or one at a time.",
            demo({
              name: "resizable-panels",
              title: "Resizable panels",
              about: "Drag the bar, or focus it and use the arrow keys. Home and End go to the limits.",
              wide: true,
              children: [
                h.div.class("h-48 overflow-hidden rounded-md border").children(
                  ResizablePanels(h, {
                    key: "split",
                    label: "Resize the panels",
                    size: model.size,
                    onResize: (size) => Msg.Resized({ size }),
                    first: h.div.class("p-4 text-[13px] text-muted-foreground").children(`First panel: ${Math.round(model.size)}%`),
                    second: h.div.class("p-4 text-[13px] text-muted-foreground").children(`Second panel: ${100 - Math.round(model.size)}%`)
                  })
                )
              ]
            }),
            demo({
              name: "carousel",
              title: "Carousel",
              about: "One slide at a time. It never moves by itself, and says which slide it's on.",
              children: [
                Carousel(h, {
                  label: "Screenshots",
                  count: 4,
                  index: model.slide,
                  onIndex: (index) => Msg.Slid({ index }),
                  slide: (index) =>
                    h.div.class("grid h-32 place-items-center text-lg font-semibold text-background").style({ background: `var(--chart-${index + 1})` })
                      .children(`Slide ${index + 1}`)
                })
              ]
            })
          )
        )
        )
      ]
    })
  }
})

Effect.runFork(Layer.launch(BrowserHost.mount(Page, {}, document.getElementById("app")!)))
