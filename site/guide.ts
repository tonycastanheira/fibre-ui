// A page of the docs: the sidebar, the page's Markdown and its outline. Each
// HTML file in `guides/` names its page in `data-page` and loads this.
import { Effect, Layer, Option, Schema } from "effect"
import { Command, Component, Mount, UiSchema } from "effect/ui"
import { BrowserHost, Html, HtmlMount, HtmlSubscription, Markdown } from "effect/ui/html"
import { CodeBlock } from "#ui/code-block"
import { CommandPalette } from "#ui/command-palette"
import { KbdGroup } from "#ui/kbd"
import { TableOfContents } from "#ui/table-of-contents"
import { cn } from "#lib/cn"
import roadmap from "../ROADMAP.md"
import { componentCount } from "./count.ts"
import { outlineOf, plain } from "./doc-outline.ts"
import { SearchResult, searchDocs } from "./docs-search.ts"
import { guideHref, groups, order } from "./guides-nav.ts"
import { Icon } from "./icons.ts"
import { islandDefinitions } from "./islands.ts"
import { Eyebrow, page as sitePage, root } from "./shell.ts"

const href = (slug: string) => guideHref({ root, slug })

// Every page, compiled to a document by Effect UI's Markdown plugin.
const files = import.meta.glob<{ readonly default: Markdown.DocumentEncoded; readonly frontmatter?: { readonly description?: string } }>(
  "./content/*.md",
  { eager: true }
)

interface Page {
  readonly slug: string
  readonly title: string
  readonly description: string | undefined
  readonly document: Markdown.Document
}

const pageOf = (options: { readonly slug: string; readonly encoded: Markdown.DocumentEncoded; readonly description?: string | undefined }): Page => {
  const document = Markdown.decodeDocument(options.encoded)
  // A page's first line is its title, which the layout draws itself.
  const [first, ...rest] = document.blocks
  const titled = first !== undefined && first._tag === "Heading" && first.level === 1
  return {
    slug: options.slug,
    title: titled ? plain(first.content) : options.slug,
    description: options.description,
    document: titled ? { ...document, blocks: rest } : document
  }
}

const pages: ReadonlyMap<string, Page> = new Map([
  ...Object.entries(files).map(([path, file]) => {
    const slug = path.slice(path.lastIndexOf("/") + 1, -".md".length)
    return [slug, pageOf({ slug, encoded: file.default, description: file.frontmatter?.description })] as const
  }),
  ["roadmap", pageOf({ slug: "roadmap", encoded: roadmap, description: "What is done and what is planned." })] as const
])

const slug = document.body.dataset["page"] ?? "index"
const page = pages.get(slug) ?? pages.get("index")!
const titleOf = (name: string): string => pages.get(name)?.title ?? name

// The page's second and third level headings, for the outline.
const outline = outlineOf(page.document.blocks)

const position = order.indexOf(page.slug)
const previous = position > 0 ? order[position - 1] : undefined
const next = position >= 0 ? order[position + 1] : undefined

const Message = UiSchema.TaggedEnum({
  HeadingOnScreen: { id: Schema.String, onScreen: Schema.Boolean },
  SearchOpened: { open: Schema.Boolean },
  SearchQueried: { query: Schema.String },
  SearchFound: { query: Schema.String, results: Schema.Array(SearchResult) },
  SearchFailed: { query: Schema.String },
  SearchRan: { value: Schema.String }
})
type Message = typeof Message.Type

// Searches the docs' index a moment after the typing stops. A newer search
// drops the one still running, so results never arrive out of order.
const Search = Command.make("docs/Search", { args: { query: Schema.String }, mode: "switch" }, ({ query }) =>
  Effect.sleep("120 millis").pipe(
    Effect.andThen(Effect.tryPromise(() => searchDocs({ root, query }))),
    Effect.map((results) => Message.SearchFound({ query, results })),
    Effect.orElseSucceed(() => Message.SearchFailed({ query }))
  ))

// Opens a result's page, at its section.
const Open = Command.make("docs/Open", { args: { href: Schema.String } }, ({ href }) => Effect.sync(() => location.assign(href)))

// The browser looks for a link's `#section` when the page loads, before the
// page is drawn, so finds nothing. Once the article is drawn, this scrolls to
// it: at once, not smoothly, as arriving on a page isn't a move within it.
const ScrollToHash = Mount.make("docs/ScrollToHash", {}, (article: HTMLElement) =>
  Effect.sync(() => {
    const id = decodeURIComponent(location.hash.slice(1))
    const target = id === "" ? null : article.ownerDocument.getElementById(id)
    if (target !== null && article.contains(target)) requestAnimationFrame(() => target.scrollIntoView({ behavior: "instant" }))
    return Component.noop
  }))

const SearchStatus = Schema.Literals(["idle", "searching", "found", "failed"])

// ⌘K on a Mac, Ctrl+K elsewhere, and / anywhere but a text field.
const mac = /Mac|iPhone|iPad/.test(navigator.userAgent)
const shortcuts = HtmlSubscription.shortcuts([
  { key: "k", mod: true, whileTyping: true, message: Message.SearchOpened({ open: true }) },
  { key: "/", message: Message.SearchOpened({ open: true }) }
])

// The button that opens the search, drawn like a search field.
const SearchButton = (h: Html.H<Message>, options: { readonly class?: string } = {}) =>
  h.button.attrs({ type: "button", "aria-keyshortcuts": "Control+K Meta+K /" }).class(cn(
    "flex h-9 w-full items-center gap-2 rounded-md border bg-background px-3 text-sm text-muted-foreground hover:bg-accent hover:text-foreground",
    options.class
  )).on("click", Message.SearchOpened({ open: true })).children(
    Icon(h, { name: "search", class: "size-4 shrink-0" }),
    h.span.class("flex-1 text-left").children("Search the docs"),
    KbdGroup(h, { keys: [mac ? "⌘" : "Ctrl", "K"], size: "sm" }).attr("aria-hidden", "true")
  )

const linkClass = "font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"

// The sidebar's links: in the sidebar on a wide screen, folded above the page on a narrow one.
const Sidebar = (h: Html.H<Message>, options: { readonly label: string }) =>
  h.nav.attr("aria-label", options.label).children(
    ...groups.map((group) =>
      h.div.key(group.title).class("mt-6 first:mt-0").children(
        Eyebrow(h, { class: "px-3" }).children(group.title),
        h.ul.class("m-0 mt-2 grid list-none gap-0.5 p-0").children(
          ...group.pages.map((name) =>
            h.li.key(name).children(
              h.a.attrs({ href: href(name), ...(name === page.slug ? { "aria-current": "page" } : {}) }).class(
                "block rounded-md px-3 py-1.5 text-sm text-muted-foreground no-underline hover:text-foreground " +
                  "aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-foreground"
              ).children(titleOf(name))
            )
          )
        )
      )
    )
  )

// What a reader of the welcome page can do with Fibre UI, by area.
const features = [
  ["Themes as Schemas", "A theme is checked when it is made, and written out as CSS variables."],
  ["Contrast, measured", "Theme.audit fails a test when a colour change breaks 4.5:1 or 3:1."],
  ["Every kit control", "Button to date picker, styled on Effect UI's kit, keyboard and ARIA included."],
  ["Agent interfaces", "Messages, tool calls, approvals, plans and reasoning, folded from AG-UI events."],
  ["Data and charts", "Tables, stat cards and charts that also read as tables."],
  ["Whole products", "App shells, settings, billing, landing pages and error pages."]
] as const

const path = [
  ["installation", "Add the theme and the registry to a project."],
  ["first-app", "A themed page with a button, a field and a dialog."],
  ["themes", "Make your own theme and check its contrast."],
  ["components", "How a component is added, styled and translated."],
  ["chat", "Put a streaming agent conversation together."]
] as const

// Each colour role, drawn with the live theme's variable.
const swatches = [
  "background", "card", "muted", "primary", "brand", "brand-wash", "destructive", "success", "warning",
  "agent-working", "agent-waiting", "agent-done", "agent-failed", "chart-1", "chart-2", "chart-3", "chart-4", "chart-5"
] as const

// The islands a page can place, drawn by name.
const islandViews = {
  Features: (h: Html.H<Message>) =>
    h.div.class("my-6 overflow-hidden rounded-lg border").children(
      Eyebrow(h, { class: "border-b bg-card/60 px-4 py-2.5" }).children(`${componentCount} components, one design system`),
      h.dl.class("m-0 grid sm:grid-cols-2").children(
        ...features.map(([name, text]) =>
          h.div.key(name).class("border-b px-4 py-3.5 sm:odd:border-r sm:[&:nth-last-child(-n+2)]:border-b-0").children(
            h.dt.class("text-sm font-semibold").children(name),
            h.dd.class("m-0 mt-0.5 text-sm text-muted-foreground").children(text)
          )
        )
      )
    ),
  Path: (h: Html.H<Message>) =>
    h.ol.class("my-6 grid list-none gap-3 p-0").children(
      ...path.map(([name, text], index) =>
        h.li.key(name).children(
          h.a.attr("href", href(name)).class("flex items-start gap-4 rounded-lg border p-4 no-underline hover:bg-card").children(
            h.span.class("font-mono text-[11px] tracking-[0.14em] text-muted-foreground").attr("aria-hidden", "true").children(
              String(index + 1).padStart(2, "0")
            ),
            h.span.class("min-w-0 flex-1").children(
              h.span.class("block text-[15px] font-semibold text-foreground").children(titleOf(name)),
              h.span.class("block text-sm text-muted-foreground").children(text)
            ),
            Icon(h, { name: "arrowRight", class: "mt-1 size-4 text-muted-foreground" })
          )
        )
      )
    ),
  Swatches: (h: Html.H<Message>) =>
    h.ul.class("my-6 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3").children(
      ...swatches.map((name) =>
        h.li.key(name).class("flex items-center gap-3").children(
          h.span.class("size-8 shrink-0 rounded-md border").attrs({ style: `background: var(--${name})`, "aria-hidden": "true" }),
          h.code.class("font-mono text-[13px]").children(`--${name}`)
        )
      )
    )
}

const Docs = Html.component({
  name: "Docs",
  model: Schema.Struct({
    // The headings on screen, and the one the outline marks.
    onScreen: Schema.Array(Schema.String),
    active: Schema.NullOr(Schema.String),
    // The search: whether it shows, its text, and what the index found for it.
    search: Schema.Struct({ open: Schema.Boolean, query: Schema.String, results: Schema.Array(SearchResult), status: SearchStatus })
  }),
  message: Message
}).make({
  init: () => ({ onScreen: [], active: outline[0]?.id ?? null, search: { open: false, query: "", results: [], status: "idle" as const } }),
  subscriptions: () => [shortcuts],
  update: {
    SearchOpened: ($, { open }) => ({ ...$.model, search: { ...$.model.search, open } }),
    SearchQueried: ($, { query }) =>
      query.trim() === ""
        ? { ...$.model, search: { ...$.model.search, query, results: [], status: "idle" as const } }
        // The last results stay until the new ones come, so the list doesn't flash empty.
        : $.set({ ...$.model, search: { ...$.model.search, query, status: "searching" } }).run(Search.make({ query })),
    SearchFound: ($, { query, results }) =>
      query !== $.model.search.query ? $.model : { ...$.model, search: { ...$.model.search, results, status: "found" as const } },
    SearchFailed: ($, { query }) =>
      query !== $.model.search.query ? $.model : { ...$.model, search: { ...$.model.search, results: [], status: "failed" as const } },
    SearchRan: ($, { value }) =>
      $.set({ ...$.model, search: { ...$.model.search, open: false } }).run(Open.make({ href: `${root}${value}` }).pipe(Command.asNoop)),
    HeadingOnScreen: ($, { id, onScreen }) => {
      const visible = onScreen ? [...$.model.onScreen.filter((other) => other !== id), id] : $.model.onScreen.filter((other) => other !== id)
      // The first heading on screen, in the page's order. With none, the last one marked stays.
      const first = outline.find((heading) => visible.includes(heading.id))
      return $.evolve({ onScreen: visible, active: first?.id ?? $.model.active })
    }
  },
  view: (h, model) => {
    // Headings are drawn in order, so the nth one drawn is the nth of the outline.
    let drawn = 0
    // Each code block's title, unique on the page, since it names the block's
    // scrolling region: its own title, or its section and language, numbered
    // when a section has more than one.
    // Tables are named the same way, for the same reason.
    const titles = new Map<string, number>()
    const unique = (base: string): string => {
      const seen = (titles.get(base) ?? 0) + 1
      titles.set(base, seen)
      return seen === 1 ? base : `${base} ${seen}`
    }
    const section = () => outline[drawn - 1]?.label ?? page.title
    const codeTitle = (block: Markdown.CodeBlock): string =>
      unique(Option.getOrUndefined(block.meta) ?? `${section()} · ${Option.getOrElse(block.language, () => "text")}`)
    const body = Markdown.viewBlocks(h, page.document, {
      views: {
        Heading: (h, heading, content) => {
          const entry = heading.level === 2 || heading.level === 3 ? outline[drawn++] : undefined
          const element = heading.level <= 2
            ? h.h2.class("mt-14 mb-4 scroll-mt-24 text-2xl font-semibold tracking-tight sm:text-[28px] sm:leading-tight")
            : heading.level === 3
            ? h.h3.class("mt-10 mb-3 scroll-mt-24 text-lg font-semibold tracking-tight")
            : h.h4.class("mt-8 mb-2 text-base font-semibold")
          if (entry === undefined) return element.children(...content)
          return element.attr("id", entry.id).onMount(
            HtmlMount.OnScreen({ rootMargin: "-80px 0px -55% 0px" }).pipe(
              Mount.map((onScreen) => Message.HeadingOnScreen({ id: entry.id, onScreen }))
            )
          ).children(...content)
        },
        Paragraph: (h, _paragraph, content) => h.p.class("my-5 text-[15px] leading-7 text-pretty").children(...content),
        Link: (h, link, content) => {
          const external = /^https?:/.test(link.url)
          return h.a.attr("href", link.url).class(linkClass).children(
            ...content,
            external ? h.span.class("sr-only").children(" (another site)") : undefined
          )
        },
        InlineCode: (h, { value }) => h.code.class("rounded bg-muted px-1 py-px font-mono text-[0.88em]").children(value),
        Strong: (h, _strong, content) => h.strong.class("font-semibold").children(...content),
        CodeBlock: (h, block, index) =>
          CodeBlock(h, {
            key: `code-${index}`,
            class: "my-6",
            code: block.value.replace(/\n+$/, ""),
            language: Option.getOrElse(block.language, () => "text"),
            title: codeTitle(block)
          }),
        List: (h, list, items) =>
          (list.isOrdered ? h.ol.class("list-decimal") : h.ul.class("list-disc")).class(
            "my-5 grid gap-2 ps-6 text-[15px] leading-7 marker:text-muted-foreground"
          ).children(...items),
        ListItem: (h, item, blocks) =>
          Option.match(item.checked, {
            onNone: () => h.li.class("[&>p]:my-0").children(...blocks),
            // A task: its box is drawn, and the words "Done" or "Planned" are there for a screen reader.
            onSome: (checked) =>
              h.li.class("-ms-6 flex list-none gap-3 [&>div>p]:my-0").children(
                h.span.class(cn(
                  "mt-1.5 inline-flex size-4 shrink-0 items-center justify-center rounded-sm border",
                  checked && "border-success bg-success/15 text-success"
                )).attr("aria-hidden", "true").children(checked ? Icon(h, { name: "check", class: "size-3" }) : undefined),
                h.div.class("min-w-0").children(h.span.class("sr-only").children(checked ? "Done: " : "Planned: "), ...blocks)
              )
          }),
        Blockquote: (h, _quote, blocks) =>
          h.div.attr("role", "note").class("my-6 rounded-lg border border-s-4 border-s-brand bg-card px-5 py-1 [&>p]:my-3 [&>p]:text-[14px]")
            .children(...blocks),
        ThematicBreak: (h) => h.hr.class("my-10"),
        Table: (h, _table, headerRow, bodyRows) =>
          h.div.attrs({ tabindex: "0", role: "region", "aria-label": unique(`${section()} · table`) }).class("my-6 overflow-x-auto rounded-lg border").children(
            h.table.class("w-full min-w-[34rem] border-collapse text-left text-sm").children(
              h.thead.class("bg-card").children(headerRow),
              h.tbody.children(...bodyRows)
            )
          ),
        TableRow: (h, _row, cells) => h.tr.class("border-b last:border-b-0").children(...cells),
        TableCell: (h, _cell, content, _alignment, isHeader) =>
          isHeader
            ? h.th.attr("scope", "col").class(
              "border-b px-4 py-2.5 font-mono text-[11px] font-medium tracking-[0.12em] whitespace-nowrap text-muted-foreground uppercase"
            ).children(...content)
            : h.td.class("px-4 py-2.5 align-top leading-6").children(...content)
      },
      islands: Markdown.islandsFor(islandDefinitions, {
        Features: (h) => islandViews.Features(h),
        Path: (h) => islandViews.Path(h),
        Swatches: (h) => islandViews.Swatches(h)
      })
    })

    return sitePage(h, {
      page: "docs",
      content: [
        h.div.key("docs").class("lg:grid lg:grid-cols-[232px_minmax(0,1fr)] xl:grid-cols-[232px_minmax(0,1fr)_216px]").children(
          h.aside.attr("aria-label", "Docs sidebar").class(
            "sticky top-16 hidden h-[calc(100dvh-4rem)] overflow-y-auto border-e px-3 py-8 lg:block"
          ).children(SearchButton(h, { class: "mb-6" }), Sidebar(h, { label: "Docs" })),
          h.div.class("min-w-0 px-5 py-10 sm:px-12 sm:py-14").children(
            SearchButton(h, { class: "mb-3 lg:hidden" }),
            // On a narrow screen the sidebar folds above the page.
            h.details.class("group mb-8 rounded-lg border lg:hidden").children(
              h.summary.class(
                "flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden"
              ).children(
                h.span.children("Docs: ", h.span.class("text-muted-foreground").children(page.title)),
                h.span.attr("aria-hidden", "true").class("text-muted-foreground transition-transform group-open:rotate-90 motion-reduce:transition-none")
                  .children("›")
              ),
              h.div.class("border-t px-1 py-4").children(Sidebar(h, { label: "Docs, folded" }))
            ),
            h.article.class("mx-auto max-w-[720px]").onMount(ScrollToHash()).children(
              Eyebrow(h).children(groups.find((group) => group.pages.includes(page.slug))?.title ?? "Docs"),
              h.h1.class("m-0 mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-[44px] sm:leading-[1.1]").children(page.title),
              page.description === undefined
                ? undefined
                : h.p.class("m-0 mt-5 text-lg leading-8 text-pretty text-muted-foreground").children(page.description),
              h.div.class("mt-8").children(...body),
              h.nav.attr("aria-label", "Previous and next page").class("mt-16 grid gap-3 border-t pt-8 sm:grid-cols-2").children(
                previous === undefined ? h.span.key("none") : h.a.key("previous").attr("href", href(previous)).class(
                  "rounded-lg border p-4 no-underline hover:bg-card"
                ).children(
                  Eyebrow(h).children("Previous"),
                  h.span.class("mt-1 block text-[15px] font-semibold text-foreground").children(titleOf(previous))
                ),
                next === undefined ? undefined : h.a.key("next").attr("href", href(next)).class(
                  "rounded-lg border p-4 text-right no-underline hover:bg-card"
                ).children(
                  Eyebrow(h).children("Next"),
                  h.span.class("mt-1 block text-[15px] font-semibold text-foreground").children(titleOf(next))
                )
              )
            )
          ),
          h.div.class("hidden border-s px-5 py-14 xl:block").children(
            outline.length === 0 ? undefined : TableOfContents(h, { items: outline, active: model.active ?? undefined, class: "sticky top-24" })
          )
        ),
        CommandPalette(h, {
          key: "docs-search",
          title: "Search the docs",
          placeholder: "Search the docs",
          open: model.search.open,
          query: model.search.query,
          commands: model.search.results,
          // The index has already matched them.
          filter: "none",
          emptyLabel: model.search.query.trim() === ""
            ? "Type a word to search the docs."
            : model.search.status === "failed"
            ? "Search isn't available right now."
            : model.search.status === "searching"
            ? "Searching…"
            : `Nothing in the docs matches “${model.search.query.trim()}”.`,
          resultsLabel: (count) => (count === 1 ? "1 section found" : `${count} sections found`),
          onOpenChange: (open) => Message.SearchOpened({ open }),
          onQuery: (query) => Message.SearchQueried({ query }),
          onRun: (value) => Message.SearchRan({ value })
        })
      ]
    })
  }
})

Effect.runFork(Layer.launch(BrowserHost.mount(Docs, {}, document.getElementById("app")!)))
