// The home page: what Fibre UI is, a board of live components from across the
// catalogue, every group with a few of its components, a live agent, the
// theme's colours, and how to install it.
import { Effect, Layer, Schema } from "effect"
import { Command, type View, UiSchema } from "effect/ui"
import { BrowserHost, Html, HtmlCommand } from "effect/ui/html"
import { Field } from "effect/ui/kit"
import { ActivityFeed } from "#ui/activity-feed"
import { AreaChart } from "#ui/area-chart"
import { Button } from "#ui/button"
import { CodeBlock } from "#ui/code-block"
import { CopyButton } from "#ui/copy-button"
import { CourseCard } from "#ui/course-card"
import { FieldDescription, FieldLabel, FieldRoot } from "#ui/field"
import { Input } from "#ui/input"
import { ProgressRing } from "#ui/progress-ring"
import { QuizQuestion, type QuizQuestionData, quizQuestionRefs } from "#ui/quiz-question"
import { SegmentedControl } from "#ui/segmented-control"
import { StatCard } from "#ui/stat-card"
import { StatsBand } from "#ui/stats-band"
import { Switch, SwitchLabel } from "#ui/switch"
import { Textarea } from "#ui/textarea"
import { cn } from "#lib/cn"
import {
  Bell,
  BookOpen,
  Bot,
  Calendar,
  Camera,
  ChartBar,
  Cloud,
  Database,
  FileText,
  Folder,
  Globe,
  Heart,
  House,
  Image,
  Inbox,
  Lock,
  Mail,
  Map,
  Mic,
  Package,
  Pencil,
  Rocket,
  Search,
  Settings,
  Share2,
  ShoppingCart,
  Star,
  Terminal,
  Trash2,
  User,
  Users,
  Wifi,
  Zap
} from "lucide"
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url"
import { Icon as LucideIcon } from "#ui/icon"
import { PdfViewer } from "#ui/pdf-viewer"
import { RichTextEditor } from "#ui/rich-text-editor"
import handbook from "./assets/ward-handbook.pdf?url&no-inline"
import { Chat } from "./chat.ts"
import { componentCount, componentTitle } from "./count.ts"
import { groups, highlights } from "./groups.ts"
import { Icon, type IconName } from "./icons.ts"
import { buttonLink, Eyebrow, page, sectionTitle } from "./shell.ts"

const registries = `{
  "registries": {
    "@fibre": "https://tonycastanheira.github.io/fibre-ui/r/{name}.json"
  }
}`

// The command in the hero, which a visitor copies to add their first components.
const one = "bunx shadcn@latest add @fibre/app-shell @fibre/data-table"

const swatches = [
  ["background", "Background"],
  ["card", "Card"],
  ["primary", "Primary"],
  ["brand", "Brand"],
  ["brand-wash", "Brand wash"],
  ["muted", "Muted"],
  ["destructive", "Destructive"],
  ["agent-working", "Working"],
  ["agent-waiting", "Waiting"],
  ["agent-done", "Done"],
  ["agent-failed", "Failed"],
  ["chart-1", "Chart 1"],
  ["chart-2", "Chart 2"],
  ["chart-3", "Chart 3"],
  ["chart-4", "Chart 4"],
  ["chart-5", "Chart 5"]
] as const

const solves: ReadonlyArray<{
  readonly problem: string
  readonly icon: IconName
  readonly title: string
  readonly points: ReadonlyArray<string>
}> = [
  {
    problem: "Brand colours that fail contrast the day someone picks them.",
    icon: "palette",
    title: "Themes as a Schema",
    points: ["Every colour role, the shape, motion and density", "Starter themes tested for WCAG contrast", "Written out as CSS variables"]
  },
  {
    problem: "A component library you can't change without forking it.",
    icon: "code",
    title: "Source you own",
    points: ["Installed with the shadcn CLI", "The code lands in your project", "What it builds on comes with it"]
  },
  {
    problem: "Keyboard support left for later, then never done.",
    icon: "keyboard",
    title: "Keyboard first",
    points: ["Every control works from the keyboard", "Focus goes back where it was", "Scanned for accessibility in every theme"]
  },
  {
    problem: "A screen that's a pile of parts with no frame around them.",
    icon: "layers",
    title: "Whole screens",
    points: ["App shell, sidebar and resizable panels", "Sign-in, billing, onboarding and settings", "Landing pages from hero to footer"]
  },
  {
    problem: "Numbers that only make sense to someone who can see the colours.",
    icon: "sparkles",
    title: "Data you can read",
    points: ["Charts with their numbers as a table", "Tables that sort, filter and page", "Trends with an arrow and a word, not just a colour"]
  },
  {
    problem: "An agent's event stream pieced together by hand.",
    icon: "chat",
    title: "Agent apps too",
    points: ["Run folds the AG-UI events effect/ai streams", "Plans, sources, approvals and attachments", "Announced once, never word by word"]
  }
]

const steps = [
  ["Name the registry", "Add Fibre UI's to components.json, as on the right."],
  ["Add a component", "The shadcn CLI copies it into your project, with the Fibre pieces it builds on."],
  ["Pick a theme", "Start from Fibre or Effect, or make your own from either and write it out as CSS."],
  ["Build the screens", "Forms, data, navigation and layout come as source; an agent app adds the fibre-ui package for Run."]
] as const

const check = "mt-0.5 size-4 shrink-0 text-agent-done"

// A few of Lucide's icons, for the strip that leads to the icons page.
const iconSample = [
  ["house", House], ["inbox", Inbox], ["mail", Mail], ["bell", Bell], ["calendar", Calendar], ["users", Users],
  ["user", User], ["settings", Settings], ["lock", Lock], ["search", Search], ["folder", Folder], ["file-text", FileText],
  ["image", Image], ["camera", Camera], ["mic", Mic], ["globe", Globe], ["map", Map], ["cloud", Cloud],
  ["database", Database], ["terminal", Terminal], ["bot", Bot], ["chart-bar", ChartBar], ["book-open", BookOpen], ["pencil", Pencil],
  ["share-2", Share2], ["trash-2", Trash2], ["package", Package], ["shopping-cart", ShoppingCart], ["star", Star], ["heart", Heart],
  ["zap", Zap], ["rocket", Rocket], ["wifi", Wifi]
] as const

const iconUse = `import { Rocket } from "lucide"
import { Icon } from "#ui/icon"

Icon(h, { icon: Rocket, label: "Launch" })`

// The question on the board: one answer, checked on request.
const question: QuizQuestionData = {
  id: "home-question",
  kind: "single",
  prompt: "Where does a Fibre UI component's code live once you add it?",
  options: [
    { id: "package", text: "In a package you can't change" },
    { id: "project", text: "In your own project, as source" },
    { id: "cdn", text: "On a CDN, loaded at run time" }
  ],
  correct: ["project"],
  explanation: "The shadcn CLI copies the file into your project, with the Fibre pieces it builds on, so you can change any of it."
}

const quizId = "home-quiz"

const densities = [
  { value: "compact", label: "Compact" },
  { value: "comfortable", label: "Comfortable" },
  { value: "spacious", label: "Spacious" }
] as const

const Message = UiSchema.TaggedEnum({
  TypedWorkspace: { value: Schema.String },
  PickedDensity: { value: Schema.String },
  ToggledDigest: { checked: Schema.Boolean },
  ToggledExpiry: { checked: Schema.Boolean },
  TypedNote: { value: Schema.String },
  Saved: {},
  Selected: { selected: Schema.Array(Schema.String) },
  Checked: {},
  Retried: {}
})

const Model = Schema.Struct({
  workspace: Schema.String,
  density: Schema.String,
  digest: Schema.Boolean,
  expiry: Schema.Boolean,
  note: Schema.String,
  saved: Schema.Boolean,
  selected: Schema.Array(Schema.String),
  checked: Schema.Boolean
})

/** A box on the board: the group it comes from, the components in it as links, and the live components. */
const tile = <Msg>(
  h: Html.H<Msg>,
  options: { readonly group: string; readonly names: ReadonlyArray<string>; readonly class?: string },
  ...children: ReadonlyArray<View.Content<Msg> | null>
) =>
  h.li.key(options.names.join("+")).class(cn("flex min-w-0 flex-col border bg-card", options.class)).children(
    h.div.class("flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b px-4 py-2.5").children(
      h.h3.class("m-0 font-mono text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase").children(options.group),
      h.ul.class("m-0 flex list-none flex-wrap gap-x-3 p-0 font-mono text-[11px]").attr("aria-label", `Shown: ${options.group}`).children(
        ...options.names.map((name) =>
          h.li.key(name).children(
            h.a.attr("href", `./components/${name}.html`).class(
              "inline-flex items-center gap-1 text-muted-foreground no-underline hover:text-foreground hover:underline"
            ).children(componentTitle(name), Icon(h, { name: "arrowUpRight", class: "size-3" }))
          )
        )
      )
    ),
    h.div.class("flex flex-1 flex-col gap-4 p-4").children(...children.filter((child) => child !== null))
  )

const Home = Html.component({
  name: "Home",
  model: Model,
  message: Message
}).make({
  init: () => ({ workspace: "Harbour & Co.", density: "comfortable", digest: true, expiry: false, note: "Thank you for your business.", saved: false, selected: [], checked: false }),
  update: {
    TypedWorkspace: ($, { value }) => ({ ...$.model, workspace: value, saved: false }),
    PickedDensity: ($, { value }) => ({ ...$.model, density: value, saved: false }),
    ToggledDigest: ($, { checked }) => ({ ...$.model, digest: checked, saved: false }),
    ToggledExpiry: ($, { checked }) => ({ ...$.model, expiry: checked, saved: false }),
    TypedNote: ($, { value }) => ({ ...$.model, note: value, saved: false }),
    Saved: ($) => ({ ...$.model, saved: true }),
    Selected: ($, { selected }) => ({ ...$.model, selected }),
    Checked: ($) => ({ ...$.model, checked: true }),
    // Try again goes away, so focus moves to the question to answer it again.
    Retried: ($) =>
      $.set({ ...$.model, selected: [], checked: false })
        .run(HtmlCommand.Focus.make({ ref: quizQuestionRefs(quizId).legend }).pipe(Command.asNoop))
  },
  view: (h, model) => {
    const section = "border-b px-5 py-20 sm:px-10 lg:py-28"
    return page(h, {
      page: "home",
      content: [
        // Hero
        h.section.class("relative border-b px-5 pt-20 pb-16 text-center sm:px-10 lg:pt-28").children(
          h.div.class("grid-lines pointer-events-none absolute inset-0").attr("aria-hidden", "true"),
          h.div.class("relative").children(
            h.a.attr("href", "./components.html").class(
              "inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase " +
                "no-underline hover:text-foreground"
            ).children(`// ${componentCount} components, one design system`, Icon(h, { name: "arrowRight", class: "size-3.5" })),
            h.h1.class("mx-auto mt-5 mb-0 max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-[54px] sm:leading-[1.1]")
              .children("The design system for Effect UI apps"),
            h.p.class("mx-auto mt-5 mb-0 max-w-2xl text-lg text-pretty text-muted-foreground").children(
              "Every Effect UI kit control in Fibre's style, and what's built from them: forms, tables, charts, ",
              "a rich text editor, a PDF viewer, landing pages, app screens, courses, agent blocks and every Lucide icon. ",
              "Themes you own, checked by Schema. All of it installs as source."
            ),
            h.div.class("mx-auto mt-8 flex max-w-2xl items-center rounded-lg border bg-card text-left").children(
              h.span.class("border-r px-3 py-3 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase").children("sh"),
              h.code.class("min-w-0 flex-1 overflow-x-auto px-3 font-mono text-[13px] whitespace-nowrap").children(one),
              h.span.class("mr-1.5").children(
                CopyButton(h, {
                  key: "copy-install",
                  props: { text: one, label: "Copy the install command", size: "icon-sm", variant: "ghost" }
                })
              )
            ),
            h.div.class("mt-5 flex flex-wrap justify-center gap-2").children(
              h.a.attr("href", "./components.html").class(buttonLink("primary")).children(
                Icon(h, { name: "arrowRight" }),
                "Browse components"
              ),
              h.a.attr("href", "./guides/index.html").class(buttonLink()).children("Read the docs")
            ),
            Eyebrow(h, { class: "mt-14" }).children("// Built on"),
            h.ul.class("m-0 mt-4 flex list-none flex-wrap items-center justify-center gap-x-8 gap-y-2 p-0 text-[15px] font-semibold")
              .attr("aria-label", "Built on")
              .children(
                ...["Effect", "Effect UI", "effect/ai", "AG-UI", "Tailwind CSS", "The shadcn CLI"].map((name) => h.li.key(name).children(name))
              )
          )
        ),
        // The numbers
        h.section.attr("aria-label", "Fibre UI in numbers").class("border-b px-5 py-10 sm:px-10").children(
          StatsBand(h, {
            stats: [
              { value: String(componentCount), label: "Components" },
              { value: String(groups.length), label: "Groups, from forms to agents" },
              { value: "2", label: "Starter themes, light and dark" },
              { value: "4.5:1", label: "Text contrast, checked in tests" }
            ]
          })
        ),
        // Live components from across the catalogue
        h.section.attr("aria-labelledby", "live").class(section).children(
          Eyebrow(h).children("// Live, not screenshots"),
          h.h2.attr("id", "live").class(cn(sectionTitle, "max-w-2xl")).children("One system for every kind of screen"),
          h.p.class("m-0 mt-4 max-w-xl text-lg text-pretty text-muted-foreground").children(
            "Dashboards, settings, lessons and feeds, drawn here by the components themselves. Use them: ",
            "every one works with the keyboard and follows the theme you pick at the top."
          ),
          h.ul.class("m-0 mt-12 grid list-none gap-3 p-0 lg:grid-cols-3").children(
            tile(
              h,
              { group: "Data display", names: ["stat-card"], class: "lg:col-span-2" },
              h.div.class("grid gap-3 sm:grid-cols-3").children(
                StatCard(h, { label: "Monthly revenue", value: "€48.2k", change: "+12%", trend: "up", period: "on last month" }),
                StatCard(h, { label: "Churn", value: "1.8%", change: "-0.4 pts", trend: "down", good: "down", period: "on last month" }),
                StatCard(h, { label: "Open tickets", value: "23", change: "0", trend: "flat" })
              )
            ),
            tile(
              h,
              { group: "Forms and editing", names: ["field", "segmented-control", "textarea", "switch"], class: "lg:row-span-2" },
              Field(h, {
                key: "home-workspace",
                props: { described: true, filled: model.workspace !== "" },
                view: (field) =>
                  FieldRoot(h, field).children(
                    FieldLabel(h, field).children("Workspace name"),
                    Input(h, {
                      element: field.control(h.input),
                      props: { value: model.workspace },
                      onUpdate: ({ value }) => Message.TypedWorkspace({ value })
                    }).attrs({ name: "workspace", autocomplete: "organization" }),
                    FieldDescription(h, field).children("Shown on invoices and in emails.")
                  )
              }),
              h.div.class("grid gap-2").children(
                h.p.class("m-0 text-sm font-medium").attr("aria-hidden", "true").children("Density"),
                SegmentedControl(h, {
                  key: "home-density",
                  label: "Density",
                  value: model.density,
                  items: densities,
                  onPick: (value) => Message.PickedDensity({ value })
                }),
                h.p.class("m-0 text-[13px] text-muted-foreground").children(
                  `${densities.find((each) => each.value === model.density)?.label ?? "Comfortable"} rows in tables and lists.`
                )
              ),
              h.div.class("grid gap-2").children(
                h.label.class("text-sm font-medium").attr("for", "home-note").children("Invoice note"),
                Textarea(h)
                  .attrs({ id: "home-note", name: "note", rows: "3" })
                  .value(model.note)
                  .on("input", ({ value }) => Message.TypedNote({ value }))
              ),
              h.div.class("grid gap-3").children(
                SwitchLabel(h).children(
                  Switch(h, { props: { checked: model.digest, name: "digest" }, onToggle: ({ checked }) => Message.ToggledDigest({ checked }) }),
                  "Email me a weekly summary"
                ),
                SwitchLabel(h).children(
                  Switch(h, { props: { checked: model.expiry, name: "expiry" }, onToggle: ({ checked }) => Message.ToggledExpiry({ checked }) }),
                  "Warn me before a card expires"
                )
              ),
              h.div.class("mt-auto flex flex-wrap items-center gap-3 border-t pt-4").children(
                Button(h, { size: "sm", onPress: Message.Saved() }).children("Save changes"),
                h.p.class("m-0 inline-flex items-center gap-1.5 text-[13px] text-muted-foreground").attr("role", "status").children(
                  model.saved ? [Icon(h, { name: "check", class: "size-4 text-agent-done" }), `Saved: ${model.workspace || "no name"}`] : []
                )
              )
            ),
            tile(
              h,
              { group: "Charts", names: ["area-chart"], class: "lg:col-span-2" },
              AreaChart(h, {
                title: "Sessions by device",
                summary: "Phones passed desktops in April.",
                stacked: true,
                series: [{ key: "desktop", label: "Desktop" }, { key: "phone", label: "Phone" }, { key: "tablet", label: "Tablet" }],
                data: [
                  { label: "Jan", values: { desktop: 420, phone: 310, tablet: 60 } },
                  { label: "Feb", values: { desktop: 430, phone: 360, tablet: 62 } },
                  { label: "Mar", values: { desktop: 410, phone: 400, tablet: 58 } },
                  { label: "Apr", values: { desktop: 400, phone: 470, tablet: 64 } },
                  { label: "May", values: { desktop: 395, phone: 520, tablet: 70 } },
                  { label: "Jun", values: { desktop: 380, phone: 560, tablet: 66 } }
                ]
              })
            ),
            tile(
              h,
              { group: "App blocks", names: ["quiz-question"] },
              QuizQuestion(h, {
                id: quizId,
                question,
                selected: model.selected,
                checked: model.checked,
                onSelect: (selected) => Message.Selected({ selected }),
                onCheck: () => Message.Checked()
              }),
              model.checked
                ? Button(h, { variant: "outline", size: "sm", class: "w-fit", onPress: Message.Retried() }).children("Try again")
                : null
            ),
            tile(
              h,
              { group: "Data display", names: ["course-card", "progress-ring"] },
              CourseCard(h, {
                id: "home-course",
                title: "Accessible forms",
                href: "./components/course-card.html",
                lessons: 6,
                minutes: 40,
                progress: 0.5,
                state: "in-progress",
                headingLevel: 4,
                due: new Date(Date.now() + 5 * 86_400_000)
              }),
              h.div.class("grid grid-cols-2 gap-3").children(
                ...[
                  { label: "Lessons done", ring: ProgressRing(h, { label: "Lessons done", value: 3, max: 6, valueText: "3 of 6" }) },
                  { label: "Quiz score", ring: ProgressRing(h, { label: "Quiz score", value: 92, tone: "success" }) }
                ].map(({ label, ring }) =>
                  h.div.key(label).class("flex items-center gap-3 text-[13px] text-muted-foreground").children(
                    ring,
                    h.span.attr("aria-hidden", "true").children(label)
                  )
                )
              )
            ),
            tile(
              h,
              { group: "Data display", names: ["activity-feed"] },
              ActivityFeed(h, {
                label: "Recent activity",
                items: [
                  { id: "1", actor: "Ines Duarte", action: "commented on Invoice #10294", time: "10 minutes ago", content: "Sent the reminder; they'll pay on Friday." },
                  { id: "2", actor: "Rui Costa", action: "marked Invoice #10288 paid", time: "2 hours ago" },
                  { id: "3", actor: "Ines Duarte", action: "created Invoice #10294", time: "yesterday" }
                ]
              })
            )
          )
        ),
        // The big pieces: an editor, a PDF viewer and the icons
        h.section.attr("aria-labelledby", "spotlight").class(section).children(
          Eyebrow(h).children("// The big pieces, built in"),
          h.h2.attr("id", "spotlight").class(cn(sectionTitle, "max-w-2xl")).children("Write, read and draw, without another library"),
          h.p.class("m-0 mt-4 max-w-xl text-lg text-pretty text-muted-foreground").children(
            "A rich text editor, a PDF viewer and every Lucide icon, styled like the rest and as keyboard-ready. ",
            "The editor and the viewer load their engines only when they appear."
          ),
          h.ul.class("m-0 mt-12 grid list-none gap-3 p-0 lg:grid-cols-2").children(
            tile(
              h,
              { group: "Forms and editing", names: ["rich-text-editor"] },
              h.p.class("m-0 text-[13px] text-muted-foreground").children(
                "Headings, lists, links and code from the toolbar or the keyboard; Escape leaves the text for the toolbar."
              ),
              RichTextEditor(h, {
                key: "home-rich-text",
                props: {
                  label: "Release notes",
                  placeholder: "Write the release notes…",
                  content:
                    "<h2>Release 0.2</h2><p>Every component now follows the <strong>density</strong> token, and the " +
                    "<a href=\"https://github.com/tonycastanheira/fibre-ui\">changelog</a> lists the rest.</p>" +
                    "<ul><li><p>A PDF viewer with find and zoom</p></li><li><p>Charts with their numbers as a table</p></li></ul>" +
                    "<h3>Fixed</h3><ol><li><p>The sidebar keeps its place between pages</p></li>" +
                    "<li><p>A late echo from the video no longer undoes a newer request</p></li></ol>",
                  class: "w-full"
                }
              })
            ),
            tile(
              h,
              { group: "Data display", names: ["pdf-viewer"] },
              h.p.class("m-0 text-[13px] text-muted-foreground").children(
                "Pages drawn as you scroll to them, with find, zoom, rotate, links and the document's contents."
              ),
              PdfViewer(h, {
                key: "home-pdf",
                props: { src: handbook, workerSrc: pdfWorker, downloadName: "ward-handbook.pdf", class: "h-[26rem] w-full" }
              })
            ),
            tile(
              h,
              { group: "Layout and feedback", names: ["icon"], class: "lg:col-span-2" },
              h.div.class("grid items-start gap-6 lg:grid-cols-[3fr_2fr]").children(
                h.div.class("grid gap-4").children(
                  h.p.class("m-0 text-[13px] text-pretty text-muted-foreground").children(
                    "Every Lucide icon, drawn with the theme's stroke. Import one by name and give it a label when it stands alone; ",
                    "beside text it stays hidden from screen readers."
                  ),
                  h.ul.class("m-0 grid list-none grid-cols-6 gap-px overflow-hidden rounded-md border bg-border p-0 sm:grid-cols-11")
                    .attr("aria-label", "Some of the icons").children(
                      // Six to a row on a phone, so the last three wait for the wider grid.
                      ...iconSample.map(([name, icon], index) =>
                        h.li.key(name).class(cn(
                          "flex aspect-square items-center justify-center bg-card text-foreground",
                          index >= 30 && "max-sm:hidden"
                        )).attr("title", name).children(
                          LucideIcon(h, { icon, label: name, class: "size-5" })
                        )
                      )
                    ),
                  h.a.attr("href", "./icons.html").class(cn(buttonLink(), "w-fit")).children(
                    Icon(h, { name: "search" }),
                    "Search all the icons"
                  )
                ),
                CodeBlock(h, { key: "icon-use", code: iconUse, title: "An icon", language: "ts" })
              )
            )
          )
        ),
        // Every group, with a few of its components
        h.section.attr("aria-labelledby", "catalogue").class(section).children(
          h.div.class("flex flex-wrap items-end justify-between gap-6").children(
            h.div.children(
              Eyebrow(h).children("// The catalogue"),
              h.h2.attr("id", "catalogue").class(cn(sectionTitle, "max-w-2xl")).children("Everything a product needs, in one style")
            ),
            h.a.attr("href", "./components.html").class(buttonLink()).children(
              `All ${componentCount} components`,
              Icon(h, { name: "arrowRight" })
            )
          ),
          h.ul.class("m-0 mt-12 grid list-none gap-3 p-0 md:grid-cols-2 lg:grid-cols-3").children(
            ...groups.map((group, index) =>
              h.li.key(group.id).class("flex flex-col border bg-background p-5").children(
                h.span.class("font-mono text-[11px] tracking-[0.14em] text-muted-foreground").attr("aria-hidden", "true")
                  .children(String(index + 1).padStart(2, "0")),
                h.h3.class("m-0 mt-2 text-lg font-semibold tracking-tight").children(
                  h.a.attr("href", `./components.html#${group.id}`).class("text-foreground no-underline hover:underline").children(group.title)
                ),
                h.p.class("m-0 mt-2 text-sm text-pretty text-muted-foreground").children(group.about),
                h.ul.class("m-0 mt-5 flex list-none flex-wrap gap-1.5 p-0").attr("aria-label", `Some of the ${group.title.toLowerCase()}`).children(
                  ...highlights[group.id].map((name) =>
                    h.li.key(name).children(
                      h.a.attr("href", `./components/${name}.html`).class(
                        "inline-flex rounded-md border bg-card px-2 py-1 text-[13px] text-foreground no-underline hover:bg-accent"
                      ).children(componentTitle(name))
                    )
                  )
                )
              )
            )
          )
        ),
        // The agent to try
        h.section.attr("aria-labelledby", "try").class(section).children(
          h.div.class("grid items-end gap-8 lg:grid-cols-[3fr_2fr]").children(
            h.div.children(
              Eyebrow(h).children("// Agent apps"),
              h.h2.attr("id", "try").class(sectionTitle).children("Try an agent"),
              h.p.class("m-0 mt-4 max-w-xl text-lg text-pretty text-muted-foreground").children(
                "A mock agent, no API key. It thinks, searches, then asks before it emails anyone. ",
                "Run folds the AG-UI events effect/ai streams; the blocks draw them."
              )
            ),
            h.div.class("grid gap-5").children(
              h.ul.class("m-0 grid list-none gap-2 p-0 text-[13px] text-muted-foreground").children(
                ...["Messages that stream and are announced once", "Tool calls, reasoning and plans", "Approval before anything leaves"].map((point) =>
                  h.li.key(point).class("flex gap-2.5").children(Icon(h, { name: "check", class: check }), point)
                )
              ),
              h.div.class("flex flex-wrap gap-2").children(
                h.a.attr("href", "./components.html#agent").class(buttonLink()).children("The agent blocks", Icon(h, { name: "arrowRight" })),
                h.a.attr("href", "./agent.html").class(buttonLink()).children("With a real model")
              )
            )
          ),
          h.div.class("mt-12 rounded-lg border bg-card p-4").children(Chat(h, { key: "chat" }))
        ),
        // What it solves
        h.section.attr("aria-labelledby", "solves").class(section).children(
          Eyebrow(h).children("// What it solves"),
          h.h2.attr("id", "solves").class(cn(sectionTitle, "max-w-md")).children("The parts every product needs, done properly"),
          h.ul.class("m-0 mt-12 grid list-none gap-3 p-0 md:grid-cols-2 lg:grid-cols-3").children(
            ...solves.map((item) =>
              h.li.key(item.title).class("border bg-background p-5").children(
                h.p.class("m-0 min-h-10 text-sm text-pretty text-muted-foreground").children(item.problem),
                h.div.class("my-4 flex items-center gap-3 text-muted-foreground").attr("aria-hidden", "true").children(
                  h.span.class("h-px flex-1 bg-border"),
                  Icon(h, { name: "arrowDown", class: "size-3.5" }),
                  h.span.class("h-px flex-1 bg-border")
                ),
                h.h3.class("m-0 flex items-center gap-2 font-mono text-[13px] font-semibold tracking-[0.08em] uppercase").children(
                  Icon(h, { name: item.icon }),
                  item.title
                ),
                h.ul.class("m-0 mt-3 grid list-none gap-2 p-0 text-[13px] text-muted-foreground").children(
                  ...item.points.map((point) =>
                    h.li.key(point).class("flex gap-2.5").children(Icon(h, { name: "check", class: check }), point)
                  )
                )
              )
            )
          )
        ),
        // The theme's colours
        h.section.attr("aria-labelledby", "themes").class(section).children(
          Eyebrow(h).children("// Your theme"),
          h.h2.attr("id", "themes").class(sectionTitle).children("Every colour is a token"),
          h.p.class("m-0 mt-4 max-w-xl text-lg text-pretty text-muted-foreground").children(
            "Switch the theme or the colour scheme at the top of the page: every colour here, every component above, ",
            "and the whole site follow."
          ),
          h.ul.class("m-0 mt-12 grid list-none grid-cols-2 border-t border-l p-0 sm:grid-cols-4 lg:grid-cols-8").children(
            ...swatches.map(([token, label]) =>
              h.li.key(token).class("grid gap-2 border-r border-b p-3 text-xs").children(
                h.span.class("h-12 rounded-md border").style({ background: `var(--${token})` }),
                h.span.class("font-medium").children(label),
                h.code.class("font-mono text-[11px] text-muted-foreground").children(`--${token}`)
              )
            )
          ),
          h.a.attr("href", "./design.html").class("mt-6 inline-flex items-center gap-1.5 text-[13px] font-medium text-foreground no-underline hover:underline")
            .children("The whole design system", Icon(h, { name: "arrowRight", class: "size-3.5" }))
        ),
        // Install
        h.section.attr("aria-labelledby", "install").class(cn(section, "grid items-start gap-12 lg:grid-cols-[2fr_3fr]")).children(
          h.div.class("lg:sticky lg:top-28").children(
            Eyebrow(h).children("// Install"),
            h.h2.attr("id", "install").class(sectionTitle).children("One registry, one command"),
            h.ol.class("m-0 mt-8 grid list-none gap-6 p-0").children(
              ...steps.map(([title, text], index) =>
                h.li.key(title).class("flex gap-4").children(
                  h.span.class("font-mono text-[11px] tracking-[0.14em] text-muted-foreground").attr("aria-hidden", "true")
                    .children(String(index + 1).padStart(2, "0")),
                  h.p.class("m-0 text-[15px] text-pretty text-muted-foreground").children(
                    h.strong.class("font-semibold text-foreground").children(title + ": "),
                    text
                  )
                )
              )
            )
          ),
          h.div.class("grid gap-4").children(
            CodeBlock(h, { key: "registries", code: registries, title: "components.json", language: "json" }),
            CodeBlock(h, { key: "add", code: one, title: "Terminal", wrap: true })
          )
        ),
        // The last word
        h.section.attr("aria-labelledby", "start").class("relative px-5 py-24 text-center sm:px-10").children(
          h.div.class("grid-lines pointer-events-none absolute inset-0 rotate-180").attr("aria-hidden", "true"),
          h.div.class("relative").children(
            h.h2.attr("id", "start").class("mx-auto my-0 max-w-xl text-3xl font-bold tracking-tight text-balance sm:text-[44px] sm:leading-[1.1]")
              .children("Build the whole product from parts you own"),
            h.div.class("mt-8 flex flex-wrap justify-center gap-2").children(
              h.a.attr("href", "./components.html").class(buttonLink("primary")).children(
                Icon(h, { name: "arrowRight" }),
                "Browse components"
              ),
              h.a.attr("href", "./guides/index.html").class(buttonLink()).children("Read the docs"),
              h.a.attr("href", "https://github.com/tonycastanheira/fibre-ui/blob/main/ROADMAP.md").class(buttonLink()).children("Read the roadmap")
            )
          )
        )
      ]
    })
  }
})

Effect.runFork(Layer.launch(BrowserHost.mount(Home, {}, document.getElementById("app")!)))
