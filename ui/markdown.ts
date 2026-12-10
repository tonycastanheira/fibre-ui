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

/**
 * Splits `[1]`-style markers in a run of text into citations, when the
 * number names one of `sources`. Others stay as text.
 */
const cite = <Msg>(h: Html.H<Msg>, text: string, sources: ReadonlyArray<Source>) =>
  text.split(/(\[\d+\])/).map((part) => {
    const index = /^\[(\d+)\]$/.exec(part)?.[1]
    const source = index === undefined ? undefined : sources[Number(index) - 1]
    return source === undefined ? part : Citation(h, { index: Number(index), source })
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
 * `key` must be unique on the page: the code blocks' copy buttons use it.
 */
export const Markdown = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly key: string
    readonly source: string
    readonly sources?: ReadonlyArray<Source> | undefined
    readonly images?: "link" | "show" | undefined
    readonly imageLabel?: string | undefined
    readonly newTabLabel?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const { document } = MarkdownParser.parseMarkdownLenient(options.source, { islands: {}, inlineIslands: {} })
  const sources = options.sources ?? []
  const newTab = options.newTabLabel ?? "opens in a new tab"
  return Md.view(h, document, {
    views: {
      Text: (h, text) => (sources.length === 0 ? text.value : h.span.children(...cite(h, text.value, sources))),
      Paragraph: (h, _, content) => h.p.class("my-0").children(...content),
      Heading: (h, heading, content) =>
        h[`h${heading.level}`].class(cn("mt-2 mb-0 font-semibold tracking-tight", headings[heading.level])).children(...content),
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
              `${options.imageLabel ?? "Image"}: ${image.alt === "" ? image.url : image.alt}`,
              external(image.url) ? h.span.class("sr-only").children(` (${newTab})`) : ""
            ),
      CodeBlock: (h, block, index) =>
        CodeBlock(h, {
          key: `${options.key}-code-${index}`,
          code: block.value,
          ...(Option.isSome(block.language) ? { language: block.language.value } : {})
        }),
      List: (h, list, items) =>
        list.isOrdered
          ? h.ol
            .class("my-0 grid list-decimal gap-1 pl-6 marker:text-muted-foreground")
            .attrs(Option.isSome(list.startNumber) && list.startNumber.value !== 1 ? { start: String(list.startNumber.value) } : {})
            .children(...items)
          : h.ul.class("my-0 grid list-disc gap-1 pl-6 marker:text-muted-foreground").children(...items),
      ListItem: (h, item, blocks) =>
        Option.isSome(item.checked)
          ? h.li.class("-ml-6 flex list-none items-start gap-2").children(
            h.input.class("mt-1 accent-brand").attrs({ type: "checkbox", disabled: "", ...(item.checked.value ? { checked: "" } : {}) }),
            h.div.class("grid gap-1").children(...blocks)
          )
          : h.li.class("pl-0.5 [&>*+*]:mt-1").children(...blocks),
      Blockquote: (h, _, blocks) => h.blockquote.class("m-0 grid gap-2 border-l-2 pl-3 text-muted-foreground").children(...blocks),
      ThematicBreak: (h) => h.hr.class("my-1 border-border"),
      Table: (h, _, header, rows) =>
        h.div.class("overflow-x-auto rounded-md border").attrs({ tabindex: "0", role: "region", "aria-label": "Table" }).children(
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
