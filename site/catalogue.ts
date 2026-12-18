// The components site's pages: the overview, which lists every component by
// group, and one page per component, which shows its demo and how to add it.
// Each page is its own HTML file (`components/<name>.html`, written by
// `site/pages.ts` when Vite starts), so a page is a real URL, and the browser's
// back button, links and search engines all work as usual.
import { Effect } from "effect"
import { Component, Mount, type View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { CopyButton } from "#ui/copy-button"
import { cn } from "#lib/cn"
import { headings, loadApi, loadDoc, loadExamples, loadPlayground, OnThisPage, reference, tryIt } from "./doc-page.ts"
import { kitEntries } from "./kit/index.ts"
import { Eyebrow, page, root } from "./shell.ts"

/** The groups, in the order the overview and the sidebar list them. */
export const groups = [
  { id: "editing", title: "Forms and editing", about: "Fields, choices and pickers, and changing things in place." },
  { id: "data", title: "Data display", about: "Numbers, records and people, readable at a glance and checkable in a table." },
  { id: "charts", title: "Charts", about: "Figures with a title and a summary in words, shapes as well as colours, and their numbers as a table." },
  { id: "navigation", title: "Navigation", about: "Moving around an app: by keyboard, by search, and down the side." },
  { id: "overlays", title: "Overlays and menus", about: "Dialogs, popovers, menus and tooltips: focus goes in, Escape comes out." },
  { id: "layout", title: "Layout and feedback", about: "The frame of an app, and telling people what happened." },
  { id: "blocks", title: "Page blocks", about: "Whole sections of a landing page: the hero, proof, prices, questions and the close." },
  { id: "app", title: "App blocks", about: "The screens every app has: signing in, settings, the team." },
  { id: "agent", title: "Agent apps", about: "Blocks that draw an agent's run: messages, tool calls, approvals and plans." }
] as const

export type GroupId = (typeof groups)[number]["id"]

/**
 * One component's page. Every one installs as `@fibre/<name>`. `source`
 * says what it is: one of Fibre's blocks (`"fibre"`), or Fibre's styled
 * version of an Effect UI kit component (`"kit"`).
 */
export interface Entry<Msg> {
  readonly name: string
  readonly title: string
  readonly about: string
  readonly group: GroupId
  readonly source: "fibre" | "kit"
  readonly wide?: boolean
  readonly children: ReadonlyArray<View.Content<Msg>>
}

/** The component this page shows, from `<body data-component="…">`; none on the overview. */
export const current = document.body.dataset["component"]

/** A component page's doc, API, examples and playground. */
export interface PageDocs {
  readonly doc: Awaited<ReturnType<typeof loadDoc>>
  readonly api: Awaited<ReturnType<typeof loadApi>>
  readonly examples: Awaited<ReturnType<typeof loadExamples>>
  readonly Playground: Awaited<ReturnType<typeof loadPlayground>>
}

let loaded: PageDocs | undefined

/**
 * This page's doc, API, examples and playground. They are fetched once the
 * page's scripts run, a round trip of its own, so the page draws without them
 * and adds them when they arrive: waiting left the page blank for a moment,
 * which made moving between components feel like a reload. Starts loading
 * when this module does; resolves at once on the overview.
 */
export const docsLoaded: Promise<void> = current === undefined
  ? Promise.resolve()
  : Promise.all([loadDoc(current), loadApi({ root, name: current }), loadExamples(current), loadPlayground(current)])
    .then(([doc, api, examples, Playground]) => {
      loaded = { doc, api, examples, Playground }
    })
    // Without them the page still shows its demo and install command.
    .catch((error: unknown) => console.error("This page's docs didn't load", error))

/** This page's docs, once `docsLoaded` has resolved. */
export const pageDocs = (): PageDocs | undefined => loaded

const navKey = "fibre-components-nav"

/**
 * Keeps the sidebar's place between component pages. Each page is a new
 * document, so the list of every component would start at the top and the
 * link just clicked would jump away. The sidebar's scroll is kept for the
 * tab, and put back when the current page's link is in view with it;
 * otherwise, as when arriving from elsewhere, the current link is centred.
 */
const KeepPlace = Mount.make("components/KeepPlace", {}, (nav: HTMLElement) =>
  Effect.sync(() => {
    const link = nav.querySelector<HTMLElement>("[aria-current=page]")
    const saved = Number(sessionStorage.getItem(navKey) ?? Number.NaN)
    const top = link === null ? 0 : link.offsetTop - nav.offsetTop
    const fits = (scroll: number) => link !== null && top >= scroll && top + link.offsetHeight <= scroll + nav.clientHeight
    nav.scrollTop = Number.isFinite(saved) && fits(saved) ? saved : Math.max(0, top - (nav.clientHeight - (link?.offsetHeight ?? 0)) / 2)
    nav.addEventListener("scroll", () => sessionStorage.setItem(navKey, String(nav.scrollTop)), { passive: true })
    sessionStorage.setItem(navKey, String(nav.scrollTop))
    return Component.noop
  }))

const install = (entry: { readonly name: string }) => `bunx shadcn@latest add @fibre/${entry.name}`

const sourceLabel = { fibre: "Fibre UI", kit: "Fibre UI · on the Effect UI kit" } as const

/** Fibre UI's blocks and the kit components together, each group sorted by title. */
const merge = <Msg>(fibre: ReadonlyArray<{ readonly id: GroupId; readonly entries: ReadonlyArray<Entry<Msg>> }>, extra: ReadonlyArray<Entry<Msg>>) =>
  groups.map((group) => ({
    ...group,
    entries: [...(fibre.find((each) => each.id === group.id)?.entries ?? []), ...extra.filter((entry) => entry.group === group.id)]
      .sort((a, b) => a.title.localeCompare(b.title))
  })).filter((group) => group.entries.length > 0)

/** Draws the page the HTML asked for: the overview, or one component's page. */
export const render = <Msg>(
  h: Html.H<Msg>,
  fibre: ReadonlyArray<{ readonly id: GroupId; readonly entries: ReadonlyArray<Entry<Msg>> }>,
  docs: PageDocs | undefined
) => {
  const catalogue = merge(fibre, kitEntries(h))
  const all = catalogue.flatMap((group) => group.entries)
  const entry = all.find((each) => each.name === current)
  return page(h, {
    page: "components",
    content: entry !== undefined
      ? detail(h, { catalogue, all, entry, docs })
      : current === undefined
      ? overview(h, { catalogue, count: all.length })
      : [
        h.section.class("grid justify-items-start gap-4 px-5 py-16 sm:px-10").children(
          h.h1.class("m-0 text-3xl font-bold tracking-tight").children("No demo yet"),
          h.p.class("m-0 max-w-xl text-muted-foreground").children(`The ${current} component has no demo on this site yet. It installs as usual.`),
          h.a.attr("href", `${root}components.html`).class("text-brand underline underline-offset-4").children("All components")
        )
      ]
  })
}

const overview = <Msg>(
  h: Html.H<Msg>,
  options: { readonly catalogue: ReturnType<typeof merge<Msg>>; readonly count: number }
): ReadonlyArray<View.Content<Msg>> => [
  h.section.class("relative border-b px-5 pt-16 pb-12 sm:px-10 lg:pt-20").children(
    h.div.class("grid-lines pointer-events-none absolute inset-0").attr("aria-hidden", "true"),
    h.div.class("relative").children(
      Eyebrow(h).children("// Components"),
      h.h1.class("m-0 mt-4 max-w-2xl text-4xl font-bold tracking-tight text-balance sm:text-[48px] sm:leading-[1.1]").children(
        `${options.count} components`
      ),
      h.p.class("m-0 mt-5 max-w-2xl text-lg text-pretty text-muted-foreground").children(
        "Every component Fibre UI publishes: the controls the Effect UI kit provides, styled with Fibre's look, and the blocks built " +
          "from them. Each has its own page with a live demo and full documentation, and installs as source with the shadcn CLI."
      ),
      h.nav.attr("aria-label", "Groups").class("mt-8").children(
        h.ul.class("m-0 flex list-none flex-wrap gap-2 p-0").children(
          ...options.catalogue.map((group) =>
            h.li.key(group.id).children(
              h.a.attr("href", `#${group.id}`).class(
                "inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-[13px] no-underline hover:bg-accent"
              ).children(group.title, h.span.class("text-muted-foreground tabular-nums").children(String(group.entries.length)))
            )
          )
        )
      )
    )
  ),
  ...options.catalogue.map((group, index) =>
    h.section.key(group.id).class("border-b px-5 py-12 last:border-b-0 sm:px-10").attr("aria-labelledby", group.id).children(
      Eyebrow(h).children(`// ${String(index + 1).padStart(2, "0")}`),
      h.h2.class("m-0 mt-3 text-2xl font-semibold tracking-tight").attr("id", group.id).children(group.title),
      h.p.class("m-0 mt-2 max-w-2xl text-[15px] text-pretty text-muted-foreground").children(group.about),
      h.ul.class("m-0 mt-8 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3").children(
        ...group.entries.map((entry) =>
          h.li.key(entry.name).children(
            h.a.attr("href", `${root}components/${entry.name}.html`).class(
              "group grid h-full content-start gap-1.5 rounded-lg border bg-card p-4 text-[13px] no-underline transition-colors hover:border-foreground/30 hover:bg-accent/40"
            ).children(
              h.span.class("flex items-center justify-between gap-2").children(
                h.span.class("font-semibold text-foreground").children(entry.title),
                h.span.class("font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase").children(entry.source === "fibre" ? "fibre" : "kit")
              ),
              h.span.class("text-pretty text-muted-foreground").children(entry.about)
            )
          )
        )
      )
    )
  )
]

const sidebar = <Msg>(h: Html.H<Msg>, options: { readonly catalogue: ReturnType<typeof merge<Msg>>; readonly entry: Entry<Msg> }) =>
  options.catalogue.map((group) =>
    h.div.key(group.id).class("grid gap-1").children(
      h.h2.class("m-0 px-3 font-mono text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase").children(group.title),
      h.ul.class("m-0 grid list-none gap-px p-0").children(
        ...group.entries.map((each) =>
          h.li.key(each.name).children(
            h.a.attrs({ href: `${each.name}.html`, ...(each.name === options.entry.name ? { "aria-current": "page" } : {}) }).class(cn(
              "block rounded-md px-3 py-1 text-[13px] no-underline",
              each.name === options.entry.name
                ? "bg-accent font-medium text-foreground"
                : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
            )).children(each.title)
          )
        )
      )
    )
  )

const detail = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly catalogue: ReturnType<typeof merge<Msg>>
    readonly all: ReadonlyArray<Entry<Msg>>
    readonly entry: Entry<Msg>
    readonly docs: PageDocs | undefined
  }
): ReadonlyArray<View.Content<Msg>> => {
  const { docs, entry } = options
  const group = groups.find((each) => each.id === entry.group)!
  const at = options.all.indexOf(entry)
  const previous = options.all[at - 1]
  const next = options.all[at + 1]
  const nav = sidebar(h, { catalogue: options.catalogue, entry })
  const pageOf = (name: string) => options.all.find((each) => each.name === name)
  return [
    h.div.class("lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_13rem]").children(
      h.details.class("border-b px-5 py-3 lg:hidden").children(
        h.summary.class("cursor-pointer text-sm font-medium").children("All components"),
        h.nav.attr("aria-label", "All components").class("mt-3 grid gap-5 pb-2").children(...nav)
      ),
      // Plain boxes: the nav inside each is the landmark.
      h.div.class("hidden border-r lg:block").children(
        h.nav.attr("aria-label", "Component pages").class("sticky top-16 grid max-h-[calc(100dvh-4rem)] gap-5 overflow-y-auto px-3 py-8")
          .onMount(KeepPlace({})).children(...nav)
      ),
      // Busy until the docs below the demo arrive, for screen readers and tests.
      h.article.class("min-w-0 px-5 py-10 sm:px-10").attr("aria-busy", docs === undefined ? "true" : "false").children(
        h.nav.attr("aria-label", "Breadcrumb").class("text-[13px] text-muted-foreground").children(
          h.ol.class("m-0 flex list-none flex-wrap items-center gap-1.5 p-0").children(
            h.li.children(h.a.attr("href", `${root}components.html`).class("text-muted-foreground no-underline hover:text-foreground").children("Components")),
            h.li.attr("aria-hidden", "true").children("/"),
            h.li.children(h.a.attr("href", `${root}components.html#${group.id}`).class("text-muted-foreground no-underline hover:text-foreground").children(group.title))
          )
        ),
        h.h1.class("m-0 mt-4 text-3xl font-bold tracking-tight sm:text-4xl").children(entry.title),
        h.p.class("m-0 mt-3 max-w-2xl text-base text-pretty text-muted-foreground").children(entry.about),
        h.div.class("mt-6 flex flex-wrap items-center gap-3").children(
          h.div.class("flex min-w-0 items-center gap-1 rounded-md border bg-card py-1 pr-1 pl-3").children(
            h.code.class("truncate font-mono text-xs").children(install(entry)),
            CopyButton(h, {
              key: `copy-${entry.name}`,
              props: { text: install(entry), label: `Copy the command that adds ${entry.title}`, size: "icon-sm", variant: "ghost" }
            })
          ),
          h.span.class("font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase").children(sourceLabel[entry.source])
        ),
        h.section.class("mt-10 scroll-mt-20").attr("aria-labelledby", "preview").children(
          h.h2.class("sr-only").attr("id", "preview").children("Preview"),
          h.div.attr("id", "demo").class("grid content-start gap-4 rounded-xl border bg-background p-5 sm:p-8").children(...entry.children)
        ),
        ...(docs === undefined ? [] : [
          ...tryIt(h, {
            name: entry.name,
            playground: docs.Playground === undefined ? undefined : docs.Playground(h, { key: `playground-${entry.name}` }),
            examples: docs.examples
          }),
          ...reference(h, { doc: docs.doc, api: docs.api, name: entry.name, pageOf })
        ]),
        h.nav.attr("aria-label", "Next and previous").class("mt-12 flex flex-wrap justify-between gap-3 border-t pt-6 text-sm").children(
          previous === undefined
            ? h.span
            : h.a.attr("href", `${previous.name}.html`).class("grid gap-0.5 rounded-lg border px-4 py-3 no-underline hover:bg-accent").children(
              h.span.class("text-xs text-muted-foreground").children("Previous"),
              h.span.class("font-medium text-foreground").children(previous.title)
            ),
          next === undefined
            ? h.span
            : h.a.attr("href", `${next.name}.html`).class("ml-auto grid gap-0.5 rounded-lg border px-4 py-3 text-right no-underline hover:bg-accent").children(
              h.span.class("text-xs text-muted-foreground").children("Next"),
              h.span.class("font-medium text-foreground").children(next.title)
            )
        )
      ),
      h.div.class("hidden py-10 pr-5 xl:block").children(
        ...(docs === undefined
          ? []
          : [OnThisPage(h, headings({ doc: docs.doc, api: docs.api, playground: docs.Playground !== undefined, examples: docs.examples }))])
      )
    )
  ]
}
