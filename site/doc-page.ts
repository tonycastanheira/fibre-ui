// The documentation on a component's page, around its live demo: when to use
// it, how, its API (read from the code), its keyboard, accessibility, motion
// and responsive behaviour, notes for AI, and related components. The page
// loads its own doc and API before it mounts, so the view stays synchronous.
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { CodeBlock } from "#ui/code-block"
import { Kbd } from "#ui/kbd"
import { Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow } from "#ui/table"
import { TableOfContents } from "#ui/table-of-contents"
import type { ApiExport } from "./api-docs.ts"
import type { Doc } from "./doc.ts"

const loaders = import.meta.glob<{ readonly default: Doc }>("./docs/*.ts")

/** This page's doc, if it has one. */
export const loadDoc = async (name: string): Promise<Doc | undefined> => {
  const load = loaders[`./docs/${name}.ts`]
  return load === undefined ? undefined : (await load()).default
}

/** This page's API, read from the component's source at build time. effectcn's components are read too. */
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
  h.ul.class("m-0 mt-3 grid max-w-3xl list-disc gap-1.5 pl-5 text-[15px] leading-relaxed text-pretty marker:text-muted-foreground").children(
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
        ...doc.keyboard.map((row) =>
          TableRow(h).key(row.keys.join("+")).children(
            TableCell(h, { class: "align-top whitespace-nowrap" }).children(
              h.span.class("inline-flex flex-wrap gap-1").children(...row.keys.map((key) => Kbd(h).key(key).children(key)))
            ),
            TableCell(h, { class: "text-[14px] whitespace-normal text-pretty" }).children(...prose(h, row.action))
          )
        )
      )
    )
  )

/** The headings of a doc, for "On this page". */
export const headings = (options: { readonly doc: Doc | undefined; readonly api: ReadonlyArray<ApiExport> }) => [
  ...(options.doc === undefined ? [] : [{ id: "when-to-use", label: "When to use" }, { id: "usage", label: "Usage" }]),
  { id: "example", label: "Example" },
  ...(options.api.length === 0 ? [] : [{ id: "api", label: "API reference" }]),
  ...(options.doc === undefined ? [] : [
    { id: "keyboard", label: "Keyboard" },
    { id: "accessibility", label: "Accessibility" },
    { id: "motion", label: "Motion" },
    { id: "responsive", label: "Responsive" },
    { id: "ai", label: "Notes for AI" },
    { id: "related", label: "Related" }
  ])
]

export const OnThisPage = <Msg>(h: Html.H<Msg>, items: ReturnType<typeof headings>) =>
  TableOfContents(h, { items, class: "sticky top-24" })

/** What goes before the demo. */
export const beforeDemo = <Msg>(h: Html.H<Msg>, options: { readonly doc: Doc | undefined; readonly name: string; readonly pageOf: (name: string) => { readonly title: string } | undefined }) => {
  const { doc } = options
  if (doc === undefined) return []
  return [
    Section(h, { id: "when-to-use", title: "When to use" },
      h.div.class("mt-3 grid max-w-3xl gap-6 sm:grid-cols-2").children(
        h.div.children(
          h.h3.class("m-0 font-mono text-[11px] font-semibold tracking-[0.14em] text-success uppercase").children("Use it for"),
          List(h, doc.whenToUse.map((text) => prose(h, text)))
        ),
        h.div.children(
          h.h3.class("m-0 font-mono text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase").children("Not for"),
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
    Section(h, { id: "usage", title: "Usage" },
      CodeBlock(h, { key: `usage-${options.name}`, code: doc.usage.trim(), title: "Usage, TypeScript", class: "mt-3 max-w-3xl" })
    )
  ]
}

/** What goes after the demo. */
export const afterDemo = <Msg>(h: Html.H<Msg>, options: {
  readonly doc: Doc | undefined
  readonly api: ReadonlyArray<ApiExport>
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
      Section(h, { id: "keyboard", title: "Keyboard" },
        ...(doc.keyboard.length === 0 ? [Paragraph(h, "It takes no keyboard input of its own.")] : [keyboardTable(h, doc)])
      ),
      Section(h, { id: "accessibility", title: "Accessibility" }, List(h, doc.accessibility.map((text) => prose(h, text)))),
      Section(h, { id: "motion", title: "Motion" }, Paragraph(h, doc.motion)),
      Section(h, { id: "responsive", title: "Responsive" }, Paragraph(h, doc.responsive)),
      Section(h, { id: "ai", title: "Notes for AI" },
        Paragraph(h, "Rules for an AI assistant writing code with this component."),
        List(h, doc.aiNotes.map((text) => prose(h, text)))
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
