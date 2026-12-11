import { Option } from "effect"
import { type Html, Markdown as Md, MarkdownParser } from "effect/ui/html"
import { cn } from "#lib/cn"
import { CodeBlock } from "#ui/code-block"
import { Citation, type Source } from "#ui/sources"

const external = (url: string) => /^https?:/i.test(url.trim())

const headings = {
  1: "text-xl",
  2: "text-lg",
  3: "text-base",
  4: "text-[15px]",
  5: "text-sm",
  6: "text-sm text-muted-foreground"
} as const

/** The plain text of some inline Markdown, such as a table's header cell. */
const plain = (content: ReadonlyArray<Md.Inline>): string =>
  content
    .map((node) =>
      node._tag === "Text" || node._tag === "InlineCode"
        ? node.value
        : node._tag === "HardBreak"
        ? " "
        : node._tag === "Image"
        ? node.alt
        : plain(node.content)
    )
    .join("")
    .trim()

/** Every table in the document, in reading order, so each can be named by its position. */
const tablesOf = (blocks: ReadonlyArray<Md.Block>): ReadonlyArray<Md.Table> =>
  blocks.flatMap((block) =>
    block._tag === "Table"
      ? [block]
      : block._tag === "Blockquote" || block._tag === "Island"
      ? tablesOf(block.blocks)
      : block._tag === "List"
      ? block.items.flatMap((item) => tablesOf(item.blocks))
      : []
  )

/** Names each table's scrolling region. Pass your own to translate it. */
export const markdownTableLabel = (
  { columns, count, position }: { readonly position: number; readonly count: number; readonly columns: ReadonlyArray<string> }
): string => {
  const table = count > 1 ? `Table ${position} of ${count}` : "Table"
  const named = columns.filter((column) => column !== "")
  return named.length === 0 ? table : `${table}: ${named.join(", ")}`
}

/** Every piece of text the Markdown view adds to the document's own. */
export type MarkdownLabels = {
  /** An image shown as a link: its text, given the image's alt text, or its address when it has none. */
  readonly image: (options: { readonly text: string }) => string
  /** What a screen reader hears after an external link. */
  readonly newTab: string
  /** Names each table's scrolling region. As `markdownTableLabel`. */
  readonly table: (table: { readonly position: number; readonly count: number; readonly columns: ReadonlyArray<string> }) => string
  /** A task list's ticked box. */
  readonly done: string
  /** A task list's empty box. */
  readonly todo: string
  /** Names a code block's copy button, given the block's language when it has one. */
  readonly copyCode: (options: { readonly language: string | undefined }) => string
  /** Names the scrolling region of a code block with no language. */
  readonly code: string
}

/** The English defaults. */
export const markdownLabels: MarkdownLabels = {
  image: ({ text }) => `Image: ${text}`,
  newTab: "opens in a new tab",
  table: markdownTableLabel,
  done: "Done",
  todo: "To do",
  copyCode: ({ language }) => language === undefined ? "Copy code" : `Copy ${language}`,
  code: "Code"
}

/**
 * Splits `[1]`-style markers in a run of text into citations, when the
 * number names one of `sources`. Others stay as text. `key` names each
 * citation apart: one with a passage keeps its preview's state under it, and
 * an answer may cite the same source more than once.
 */
const cite = <Msg>(
  h: Html.H<Msg>,
  options: { readonly text: string; readonly sources: ReadonlyArray<Source>; readonly key: () => string }
) =>
  options.text.split(/(\[\d+\])/).map((part) => {
    const index = /^\[(\d+)\]$/.exec(part)?.[1]
    const source = index === undefined ? undefined : options.sources[Number(index) - 1]
    return source === undefined ? part : Citation(h, { key: options.key(), index: Number(index), source })
  })

/**
 * Markdown, such as a model's reply, rendered with Effect UI's parser: CommonMark
 * with GFM tables, strikethrough and task lists, and **no raw HTML**. Links
 * are relative or `http(s):`, `mailto:` and `tel:` only. Half-written
 * Markdown, as it streams in, renders as far as it goes.
 *
 * - Code blocks are `CodeBlock`s, each with a copy button.
 * - External links open in a new tab, and say so to screen readers.
 * - Images are shown as links, not loaded: a model's image URL could carry
 *   data out of the page, or track who read it. Pass `images: "show"` for
 *   Markdown you trust.
 * - With `sources`, `[1]`, `[2]`… in the text become citations of those
 *   sources, in order.
 *
 * - Each table scrolls sideways in a region Tab can reach, named by its
 *   position and its columns, such as "Table 2 of 3: Prop, Use".
 * - `headingOffset` moves headings down a level or more, so a reply's `#`
 *   doesn't become a second `h1` on the page.
 *
 * `key` must be unique on the page: the code blocks' copy buttons use it.
 */
export const Markdown = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page, such as the message's id: each code block's copy button is keyed from it. */
    readonly key: string
    /** The Markdown text. It may be half-written while it streams. */
    readonly source: string
    /** The sources that `[1]`, `[2]`… cite, in order. Markers with no source stay as text. */
    readonly sources?: ReadonlyArray<Source> | undefined
    /** `link` (the default) shows each image as a link to it; `show` loads it. Use `show` only for Markdown you trust. */
    readonly images?: "link" | "show" | undefined
    /** The word before an image link's text; "Image" by default. */
    readonly imageLabel?: string | undefined
    /** What a screen reader hears after an external link; "opens in a new tab" by default. */
    readonly newTabLabel?: string | undefined
    /**
     * Names each table's scrolling region from its position, from 1, the
     * number of tables, and its header cells' text. `markdownTableLabel` by
     * default, which says "Table 2 of 3: Prop, Use"; pass your own to translate it.
     */
    readonly tableLabel?: ((table: { readonly position: number; readonly count: number; readonly columns: ReadonlyArray<string> }) => string) | undefined
    /**
     * How many levels to move every heading down, so with 2 a `#` becomes an
     * `h3`, to fit under the page's own headings. Levels stop at `h6`. Headings
     * keep the size of their Markdown level. 0 by default.
     */
    readonly headingOffset?: number | undefined
    /** What a task list's boxes are called, done and not done. "Done" and "To do" by default. */
    readonly taskLabels?: { readonly done: string; readonly todo: string } | undefined
    /**
     * Replaces every word the view adds, such as for another language:
     * image links, the new-tab note, table names, task boxes and code
     * blocks' copy buttons. English by default. `imageLabel`, `newTabLabel`,
     * `tableLabel` and `taskLabels`, when given, still win.
     */
    readonly labels?: Partial<MarkdownLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const { document } = MarkdownParser.parseMarkdownLenient(options.source, { islands: {}, inlineIslands: {} })
  const sources = options.sources ?? []
  const labels = { ...markdownLabels, ...options.labels }
  const newTab = options.newTabLabel ?? labels.newTab
  const tables = tablesOf(document.blocks)
  const tableLabel = options.tableLabel ?? labels.table
  const taskLabels = options.taskLabels ?? { done: labels.done, todo: labels.todo }
  const imageText = (text: string) => options.imageLabel === undefined ? labels.image({ text }) : `${options.imageLabel}: ${text}`
  const offset = Math.max(0, Math.floor(options.headingOffset ?? 0))
  // Citations are numbered in the order they are drawn, so each has its own key.
  let cited = 0
  const citationKey = () => `${options.key}-cite-${cited++}`
  return Md.view(h, document, {
    views: {
      Text: (h, text) => (sources.length === 0 ? text.value : h.span.children(...cite(h, { text: text.value, sources, key: citationKey }))),
      Paragraph: (h, _, content) => h.p.class("my-0").children(...content),
      Heading: (h, heading, content) =>
        h[`h${Math.min(6, heading.level + offset) as Md.HeadingLevel}`]
          .class(cn("mt-2 mb-0 font-semibold tracking-tight", headings[heading.level]))
          .children(...content),
      Strong: (h, _, content) => h.strong.class("font-semibold").children(...content),
      InlineCode: (h, code) => h.code.class("rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]").children(code.value),
      Link: (h, link, content) =>
        h.a
          .class("font-medium text-brand underline underline-offset-2 hover:no-underline")
          .attrs({
            href: link.url,
            ...(Option.isSome(link.title) ? { title: link.title.value } : {}),
            ...(external(link.url) ? { target: "_blank", rel: "noopener noreferrer" } : {})
          })
          .children(...content, external(link.url) ? h.span.class("sr-only").children(` (${newTab})`) : ""),
      Image: (h, image) =>
        options.images === "show"
          ? h.img.class("max-w-full rounded-md border").attrs({ src: image.url, alt: image.alt, loading: "lazy" })
          : h.a
            .class("font-medium text-brand underline underline-offset-2")
            .attrs({ href: image.url, ...(external(image.url) ? { target: "_blank", rel: "noopener noreferrer" } : {}) })
            .children(
              imageText(image.alt === "" ? image.url : image.alt),
              external(image.url) ? h.span.class("sr-only").children(` (${newTab})`) : ""
            ),
      CodeBlock: (h, block, index) =>
        CodeBlock(h, {
          key: `${options.key}-code-${index}`,
          code: block.value,
          copyLabel: labels.copyCode({ language: Option.getOrUndefined(block.language) }),
          label: labels.code,
          ...(Option.isSome(block.language) ? { language: block.language.value } : {})
        }),
      List: (h, list, items) =>
        list.isOrdered
          ? h.ol
            .class("my-0 grid list-decimal gap-1 ps-6 marker:text-muted-foreground")
            .attrs(Option.isSome(list.startNumber) && list.startNumber.value !== 1 ? { start: String(list.startNumber.value) } : {})
            .children(...items)
          : h.ul.class("my-0 grid list-disc gap-1 ps-6 marker:text-muted-foreground").children(...items),
      ListItem: (h, item, blocks) =>
        Option.isSome(item.checked)
          ? h.li.class("-ms-6 flex list-none items-start gap-2").children(
            h.input.class("mt-1 accent-brand").attrs({
              type: "checkbox",
              disabled: "",
              // The box has no label of its own: the item's text follows it.
              "aria-label": item.checked.value ? taskLabels.done : taskLabels.todo,
              ...(item.checked.value ? { checked: "" } : {})
            }),
            h.div.class("grid gap-1").children(...blocks)
          )
          : h.li.class("ps-0.5 [&>*+*]:mt-1").children(...blocks),
      Blockquote: (h, _, blocks) => h.blockquote.class("m-0 grid gap-2 border-s-2 ps-3 text-muted-foreground").children(...blocks),
      ThematicBreak: (h) => h.hr.class("my-1 border-border"),
      Table: (h, table, header, rows) =>
        h.div.class("overflow-x-auto rounded-md border").attrs({
          tabindex: "0",
          role: "region",
          "aria-label": tableLabel({
            position: tables.indexOf(table) + 1,
            count: tables.length,
            columns: table.headerRow.cells.map((cell) => plain(cell.content))
          })
        }).children(
          h.table.class("w-full border-collapse text-[13px]").children(
            h.thead.class("bg-muted").children(header),
            h.tbody.children(...rows)
          )
        ),
      TableRow: (h, _, cells) => h.tr.class("border-b last:border-b-0").children(...cells),
      TableCell: (h, _, content, alignment, isHeader) =>
        (isHeader ? h.th.class("px-3 py-2 font-medium").attr("scope", "col") : h.td.class("px-3 py-2"))
          .style({ textAlign: alignment === "None" ? "start" : alignment.toLowerCase() })
          .children(...content)
    }
  }).class(cn("grid gap-3 leading-relaxed", options.class)).attr("data-markdown", "")
}
