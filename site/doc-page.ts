// The documentation on a component's page, after its live demo: a playground,
// examples with their code, the API (read from the code), then the guidelines
// folded away (when to use it, usage, keyboard, accessibility, motion,
// responsive behaviour, notes for AI) and related components. The page loads
// its own doc, API, examples and playground before it mounts, so the view
// stays synchronous.
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { CodeBlock } from "#ui/code-block"
import { Kbd } from "#ui/kbd"
import { Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow } from "#ui/table"
import { TableOfContents } from "#ui/table-of-contents"
import type { ApiExport } from "./api-docs.ts"
import type { Doc } from "./doc.ts"
import type { playground } from "./playground.ts"

const loaders = import.meta.glob<{ readonly default: Doc }>("./docs/*.ts")
const playgrounds = import.meta.glob<{ readonly default: ReturnType<typeof playground> }>("./playgrounds/*.ts")
const examples = import.meta.glob<{
  readonly meta: { readonly title: string; readonly about?: string }
  readonly default: <Msg>(h: Html.H<Msg>) => View.Content<Msg>
}>("./examples/*/*.ts")
const sources = import.meta.glob<string>("./examples/*/*.ts", { query: "?raw", import: "default" })

/** One example on a page: what it shows, how it's drawn, and its source. */
export interface Example {
  readonly slug: string
  readonly title: string
  readonly about: string | undefined
  readonly view: <Msg>(h: Html.H<Msg>) => View.Content<Msg>
  readonly source: string
}

/** This page's examples, in file-name order, each with its own source. */
export const loadExamples = async (name: string): Promise<ReadonlyArray<Example>> => {
  const paths = Object.keys(examples).filter((path) => path.startsWith(`./examples/${name}/`)).sort()
  return Promise.all(paths.map(async (path) => {
    const [module, source] = await Promise.all([examples[path]!(), sources[path]!()])
    return {
      slug: path.slice(path.lastIndexOf("/") + 1, -3).replace(/^\d+-/, ""),
      title: module.meta.title,
      about: module.meta.about,
      view: module.default,
      // The `meta` line is for this page, not for the reader's code.
      source: source.replace(/^export const meta = .*\n\n?/m, "").trim()
    }
  }))
}

/** This page's playground component, if it has one. */
export const loadPlayground = async (name: string) => {
  const load = playgrounds[`./playgrounds/${name}.ts`]
  return load === undefined ? undefined : (await load()).default
}

/** This page's doc, if it has one. */
export const loadDoc = async (name: string): Promise<Doc | undefined> => {
  const load = loaders[`./docs/${name}.ts`]
  return load === undefined ? undefined : (await load()).default
}

/** This page's API, read from the component's source at build time. */
export const loadApi = async (options: { readonly root: string; readonly name: string }): Promise<ReadonlyArray<ApiExport>> => {
  const response = await fetch(`${options.root}api/${options.name}.json`).catch(() => undefined)
  return response?.ok === true ? ((await response.json()) as ReadonlyArray<ApiExport>) : []
}

/** Text with `backticks` as inline code. */
export const prose = <Msg>(h: Html.H<Msg>, text: string): View.Children<Msg, never> =>
  text.split(/(`[^`]+`)/).filter((part) => part !== "").map((part) =>
    part.startsWith("`") && part.endsWith("`")
      ? h.code.class("rounded bg-muted px-1 py-px font-mono text-[0.9em]").children(part.slice(1, -1))
      : part
  )

const Section = <Msg>(h: Html.H<Msg>, options: { readonly id: string; readonly title: string }, ...children: ReadonlyArray<View.Content<Msg>>) =>
  h.section.key(options.id).class("mt-12 scroll-mt-20").attr("aria-labelledby", options.id).children(
    h.h2.class("m-0 text-lg font-semibold tracking-tight").attr("id", options.id).children(options.title),
    ...children
  )

const List = <Msg>(h: Html.H<Msg>, items: ReadonlyArray<View.Children<Msg, never>>) =>
  h.ul.class("m-0 mt-3 grid max-w-3xl list-disc gap-1.5 ps-5 text-[15px] [&>li]:min-w-0 [&>li]:[overflow-wrap:anywhere] leading-relaxed text-pretty marker:text-muted-foreground").children(
    ...items.map((item, index) => h.li.key(String(index)).children(...item))
  )

const Paragraph = <Msg>(h: Html.H<Msg>, text: string) =>
  h.p.class("m-0 mt-3 max-w-3xl text-[15px] leading-relaxed text-pretty").children(...prose(h, text))

const kindLabel = { part: "Part", component: "Component", helper: "Function" } as const

const apiTable = <Msg>(h: Html.H<Msg>, options: { readonly item: ApiExport; readonly described: Readonly<Record<string, string>> }) => {
  const { item } = options
  const rows = item.options.filter((option) => option.name !== "class")
  const hasClass = item.options.some((option) => option.name === "class")
  return h.div.key(item.name).class("mt-6 grid gap-2").children(
    h.h3.class("m-0 flex flex-wrap items-baseline gap-2 text-base font-semibold").attr("id", `api-${item.name}`).children(
      h.code.class("font-mono").children(item.name),
      h.span.class("font-mono text-[10px] font-normal tracking-[0.08em] text-muted-foreground uppercase").children(kindLabel[item.kind])
    ),
    ...(item.description === "" ? [] : [h.p.class("m-0 max-w-3xl text-[14px] leading-relaxed text-pretty text-muted-foreground").children(...prose(h, item.description))]),
    ...(item.parts === undefined ? [] : [
      h.p.class("m-0 text-[13px] text-muted-foreground").children(
        ...prose(h, `Takes \`h\`, then \`${item.parts}\` from its kit component's \`view\`, then the options below.`)
      )
    ]),
    ...(item.kind === "helper"
      ? [CodeBlock(h, { key: `sig-${item.name}`, code: item.signature, title: `${item.name} signature`, class: "max-w-3xl" })]
      : rows.length === 0
      ? [h.p.class("m-0 text-[13px] text-muted-foreground").children(...prose(h, hasClass ? "Takes only `class`." : "Takes no options."))]
      : [
        // Wide types scroll sideways, so the box is a named stop for keyboard users.
        TableContainer(h, { class: "max-w-full rounded-lg border" })
          .attrs({ tabindex: "0", role: "region", "aria-label": `${item.name} options` }).children(
          Table(h).children(
            h.caption.class("sr-only").children(`${item.name} options`),
            TableHeader(h).children(
              TableRow(h).children(
                TableHead(h).attr("scope", "col").children("Option"),
                TableHead(h).attr("scope", "col").children("Type"),
                TableHead(h).attr("scope", "col").children("Description")
              )
            ),
            TableBody(h).children(
              ...rows.map((option) =>
                TableRow(h).key(option.name).children(
                  TableCell(h, { class: "align-top font-mono text-[13px] whitespace-nowrap" }).children(
                    option.name,
                    option.optional ? h.span.class("text-muted-foreground").children("?") : h.span.class("sr-only").children(" (required)")
                  ),
                  TableCell(h, { class: "max-w-72 align-top font-mono text-[12px] break-words whitespace-normal text-muted-foreground" }).children(option.type),
                  TableCell(h, { class: "min-w-56 align-top text-[13px] whitespace-normal text-pretty" }).children(
                    ...prose(h, option.description !== "" ? option.description : options.described[option.name] ?? "")
                  )
                )
              )
            )
          )
        ),
        ...(hasClass ? [h.p.class("m-0 text-[12px] text-muted-foreground").children(...prose(h, "Every part also takes `class`, merged last, to restyle it."))] : [])
      ])
  )
}

const keyboardTable = <Msg>(h: Html.H<Msg>, doc: Doc) =>
  TableContainer(h, { class: "mt-3 max-w-3xl rounded-lg border" })
    .attrs({ tabindex: "0", role: "region", "aria-label": "Keyboard interactions" }).children(
    Table(h).children(
      h.caption.class("sr-only").children("Keyboard interactions"),
      TableHeader(h).children(
        TableRow(h).children(TableHead(h).attr("scope", "col").children("Keys"), TableHead(h).attr("scope", "col").children("Does"))
      ),
      TableBody(h).children(
        // Keyed by place as well as keys: a page may list the same keys twice, for different parts.
        ...doc.keyboard.map((row, index) =>
          TableRow(h).key(`${index}-${row.keys.join("+")}`).children(
            TableCell(h, { class: "align-top whitespace-nowrap" }).children(
              h.span.class("inline-flex flex-wrap gap-1").children(...row.keys.map((key, place) => Kbd(h).key(`${place}-${key}`).children(key)))
            ),
            TableCell(h, { class: "text-[14px] whitespace-normal text-pretty" }).children(...prose(h, row.action))
          )
        )
      )
    )
  )

/** The headings of a page, for "On this page". */
export const headings = (options: {
  readonly doc: Doc | undefined
  readonly api: ReadonlyArray<ApiExport>
  readonly playground: boolean
  readonly examples: ReadonlyArray<Example>
}) => [
  { id: "preview", label: "Preview" },
  ...(options.playground ? [{ id: "playground", label: "Playground" }] : []),
  ...(options.examples.length === 0 ? [] : [{ id: "examples", label: "Examples" }]),
  ...(options.api.length === 0 ? [] : [{ id: "api", label: "API reference" }]),
  ...(options.doc === undefined ? [] : [{ id: "guidelines", label: "Guidelines" }, { id: "related", label: "Related" }])
]

export const OnThisPage = <Msg>(h: Html.H<Msg>, items: ReturnType<typeof headings>) =>
  TableOfContents(h, { items, class: "sticky top-24" })

/** The playground, then each example: live, with its code folded under it. */
export const tryIt = <Msg>(h: Html.H<Msg>, options: {
  readonly name: string
  readonly playground: View.Content<Msg> | undefined
  readonly examples: ReadonlyArray<Example>
}) => [
  ...(options.playground === undefined ? [] : [
    Section(h, { id: "playground", title: "Playground" },
      Paragraph(h, "Change the controls to see each variant, size and state, with the code for what's on screen."),
      options.playground
    )
  ]),
  ...(options.examples.length === 0 ? [] : [
    Section(h, { id: "examples", title: "Examples" },
      ...options.examples.map((example) =>
        h.div.key(example.slug).class("mt-8 grid gap-3").children(
          h.h3.class("m-0 text-base font-semibold").attr("id", `example-${example.slug}`).children(example.title),
          ...(example.about === undefined ? [] : [h.p.class("m-0 max-w-3xl text-[14px] text-pretty text-muted-foreground").children(...prose(h, example.about))]),
          h.div.class("overflow-hidden rounded-xl border").children(
            h.div.class("flex min-h-32 flex-wrap items-center justify-center gap-3 bg-background p-6 sm:p-8").children(example.view(h)),
            h.details.class("group border-t bg-card").children(
              h.summary.class(
                "flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase " +
                  "hover:text-foreground [&::-webkit-details-marker]:hidden"
              ).children(
                h.span.attr("aria-hidden", "true").class("inline-block transition-transform group-open:rotate-90 motion-reduce:transition-none").children("›"),
                "Code"
              ),
              CodeBlock(h, { key: `example-${options.name}-${example.slug}`, code: example.source, title: `${example.title}, TypeScript`, class: "rounded-none border-x-0 border-b-0" })
            )
          )
        )
      )
    )
  ])
]

/** One folded guideline: a heading that opens to its content. */
const Fold = <Msg>(h: Html.H<Msg>, options: { readonly id: string; readonly title: string }, ...children: ReadonlyArray<View.Content<Msg>>) =>
  h.details.key(options.id).attr("id", options.id).class("group scroll-mt-20 border-b").children(
    h.summary.class("flex cursor-pointer list-none items-center gap-3 py-3.5 hover:text-brand [&::-webkit-details-marker]:hidden").children(
      h.span.attr("aria-hidden", "true").class(
        "inline-block w-3 text-muted-foreground transition-transform group-open:rotate-90 motion-reduce:transition-none"
      ).children("›"),
      h.h3.class("m-0 text-[15px] font-semibold").children(options.title)
    ),
    h.div.class("pb-6 ps-6").children(...children)
  )

/** The API reference, the guidelines folded away, and related pages. */
export const reference = <Msg>(h: Html.H<Msg>, options: {
  readonly doc: Doc | undefined
  readonly api: ReadonlyArray<ApiExport>
  readonly name: string
  readonly pageOf: (name: string) => { readonly title: string; readonly about: string } | undefined
}) => {
  const { api, doc } = options
  const related = (doc?.related ?? []).flatMap((name) => {
    const found = options.pageOf(name)
    return found === undefined ? [] : [{ name, ...found }]
  })
  return [
    ...(api.length === 0 ? [] : [
      Section(h, { id: "api", title: "API reference" },
        Paragraph(h, "Read from the component's source, so it matches the version you install."),
        ...api.map((item) => apiTable(h, { item, described: doc?.options?.[item.name] ?? {} }))
      )
    ]),
    ...(doc === undefined ? [] : [
      Section(h, { id: "guidelines", title: "Guidelines" },
        h.div.class("mt-3 max-w-3xl border-t").children(
          Fold(h, { id: "when-to-use", title: "When to use" },
            h.div.class("grid gap-6 sm:grid-cols-2").children(
              h.div.children(
                h.h4.class("m-0 font-mono text-[11px] font-semibold tracking-[0.14em] text-success uppercase").children("Use it for"),
                List(h, doc.whenToUse.map((text) => prose(h, text)))
              ),
              h.div.children(
                h.h4.class("m-0 font-mono text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase").children("Not for"),
                List(h, doc.whenNotToUse.map((item) => {
                  const instead = item.instead === undefined ? undefined : options.pageOf(item.instead)
                  return [
                    ...prose(h, item.text),
                    ...(instead === undefined || item.instead === undefined ? [] : [
                      h.span.children(" Use ", h.a.attr("href", `${item.instead}.html`).class("text-brand underline underline-offset-4").children(instead.title), ".")
                    ])
                  ]
                }))
              )
            )
          ),
          Fold(h, { id: "usage", title: "Usage" },
            CodeBlock(h, { key: `usage-${options.name}`, code: doc.usage.trim(), title: "Usage, TypeScript" })
          ),
          Fold(h, { id: "keyboard", title: "Keyboard" },
            ...(doc.keyboard.length === 0 ? [Paragraph(h, "It takes no keyboard input of its own.")] : [keyboardTable(h, doc)])
          ),
          Fold(h, { id: "accessibility", title: "Accessibility" }, List(h, doc.accessibility.map((text) => prose(h, text)))),
          Fold(h, { id: "motion", title: "Motion" }, Paragraph(h, doc.motion)),
          Fold(h, { id: "responsive", title: "Responsive" }, Paragraph(h, doc.responsive)),
          Fold(h, { id: "ai", title: "Notes for AI" },
            Paragraph(h, "Rules for an AI assistant writing code with this component."),
            List(h, doc.aiNotes.map((text) => prose(h, text)))
          )
        )
      ),
      Section(h, { id: "related", title: "Related" },
        h.ul.class("m-0 mt-3 grid list-none gap-3 p-0 sm:grid-cols-2").children(
          ...related.map((item) =>
            h.li.key(item.name).children(
              h.a.attr("href", `${item.name}.html`).class(
                "grid h-full content-start gap-1 rounded-lg border bg-card p-4 text-[13px] no-underline hover:border-foreground/30 hover:bg-accent/40"
              ).children(
                h.span.class("font-semibold text-foreground").children(item.title),
                h.span.class("text-pretty text-muted-foreground").children(item.about)
              )
            )
          )
        )
      )
    ])
  ]
}
