// The docs' search index, made with Pagefind. A docs page is drawn in the
// browser, so its built HTML has no words for Pagefind to read: each page is
// written out here from its Markdown instead, as plain HTML with the same
// heading ids `guide.ts` gives, and indexed from that. `vite.config.ts` serves
// the index at `pagefind/` while developing and writes it into the build.
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { Option, Schema } from "effect"
import type { Markdown } from "effect/ui/html"
import { MarkdownParser } from "effect/ui/html"
import * as Pagefind from "pagefind"
import { outlineOf, plain } from "./doc-outline.ts"
import { order } from "./guides-nav.ts"
import { islandDefinitions } from "./islands.ts"

const escape = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")

/** A docs page as the index reads it. */
export interface SearchPage {
  readonly slug: string
  /** Its address from the site's top folder, such as `guides/themes.html`. */
  readonly url: string
  readonly title: string
  readonly html: string
}

const frontmatter = Schema.Struct({ description: Schema.String })

const source = (folder: string, slug: string) =>
  slug === "roadmap" ? readFileSync(join(folder, "..", "ROADMAP.md"), "utf8") : readFileSync(join(folder, "content", `${slug}.md`), "utf8")

/** Every docs page, in the sidebar's order, as plain HTML. `folder` is `site/`. */
export const searchPages = (folder: string): ReadonlyArray<SearchPage> =>
  order.map((slug) => {
    const parsed = MarkdownParser.parseMarkdownWithFrontmatter(source(folder, slug), { islands: islandDefinitions, frontmatter })
    const [first, ...rest] = parsed.document.blocks
    const titled = first !== undefined && first._tag === "Heading" && first.level === 1
    const title = titled ? plain(first.content) : slug
    const blocks = titled ? rest : parsed.document.blocks
    const description = slug === "roadmap"
      ? "What is done and what is planned."
      : Option.getOrUndefined(parsed.frontmatter)?.["description"] ?? ""
    const outline = outlineOf(blocks)
    let heading = 0
    const draw = (block: Markdown.Block): string => {
      switch (block._tag) {
        case "Heading": {
          const text = escape(plain(block.content))
          if (block.level !== 2 && block.level !== 3) return `<h4>${text}</h4>`
          const id = outline[heading++]?.id ?? ""
          return `<h${block.level} id="${id}">${text}</h${block.level}>`
        }
        case "Paragraph":
          return `<p>${escape(plain(block.content))}</p>`
        case "CodeBlock":
          return `<pre>${escape(block.value)}</pre>`
        case "List":
          return `<ul>${block.items.map((item) => `<li>${item.blocks.map(draw).join("")}</li>`).join("")}</ul>`
        case "Blockquote":
          return `<blockquote>${block.blocks.map(draw).join("")}</blockquote>`
        case "Table":
          return `<table>${[block.headerRow, ...block.bodyRows].map((row) =>
            `<tr>${row.cells.map((cell) => `<td>${escape(plain(cell.content))}</td>`).join("")}</tr>`
          ).join("")}</table>`
        // The islands are drawn views, such as the colour swatches: nothing to search.
        default:
          return ""
      }
    }
    const html = `<!DOCTYPE html><html lang="en"><head><title>${escape(title)}</title></head><body>` +
      `<h1>${escape(title)}</h1><p>${escape(description)}</p>${blocks.map(draw).join("")}</body></html>`
    return { slug, url: `guides/${slug}.html`, title, html }
  })

/** One file of the index, by its path inside `pagefind/`. */
export interface SearchFile {
  readonly path: string
  readonly content: Uint8Array
}

/** The index of every docs page, as Pagefind's files. */
export const buildSearchIndex = async (folder: string): Promise<ReadonlyArray<SearchFile>> => {
  const { errors, index } = await Pagefind.createIndex({ keepIndexUrl: true, forceLanguage: "en" })
  if (index === undefined) throw new Error(`Pagefind: ${errors.join("; ")}`)
  for (const page of searchPages(folder)) {
    const added = await index.addHTMLFile({ url: `/${page.url}`, content: page.html })
    if (added.errors.length > 0) throw new Error(`Pagefind, ${page.url}: ${added.errors.join("; ")}`)
  }
  const files = await index.getFiles()
  if (files.errors.length > 0) throw new Error(`Pagefind: ${files.errors.join("; ")}`)
  await index.deleteIndex()
  // Pagefind's own search UIs come too; the docs draw their own.
  return files.files.filter((file) => !/^pagefind-(ui|modular-ui|component-ui|highlight)\./.test(file.path))
    .map((file) => ({ path: file.path, content: file.content }))
}

/** Stops Pagefind's indexer, which runs as its own process. */
export const closeSearchIndex = (): Promise<unknown> => Pagefind.close()
