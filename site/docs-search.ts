// Searching the docs from the browser: loads Pagefind's client from the
// index `search-index.ts` makes, and turns what it finds into the command
// palette's rows, a section per row, grouped by page.
import { Schema } from "effect"

/** One row: a section of a page, and the address it opens from the site's top folder. */
export const SearchResult = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  group: Schema.String,
  description: Schema.String
})
export type SearchResult = typeof SearchResult.Type

// The parts of Pagefind's client this uses. It ships as plain JavaScript.
interface PagefindData {
  readonly url: string
  readonly meta: { readonly title?: string }
  readonly excerpt: string
  readonly sub_results?: ReadonlyArray<{ readonly title: string; readonly url: string; readonly excerpt: string }>
}
interface Pagefind {
  readonly search: (query: string) => Promise<{ readonly results: ReadonlyArray<{ readonly data: () => Promise<PagefindData> }> } | null>
}

/** The most pages shown, and the most sections of each. */
const pageLimit = 8
const sectionLimit = 3

let client: Promise<Pagefind> | undefined
const load = (root: string): Promise<Pagefind> =>
  (client ??= import(/* @vite-ignore */ new URL(`${root}pagefind/pagefind.js`, document.baseURI).href).catch((error: unknown) => {
    // Not kept, so the next search tries again.
    client = undefined
    throw error
  }) as Promise<Pagefind>)

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'" }

/**
 * An excerpt's words: Pagefind marks the matches with `<mark>` and escapes
 * the rest. The result is drawn as text, never as HTML.
 */
export const excerptText = (excerpt: string): string =>
  excerpt
    .replace(/<\/?mark>/g, "")
    .replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (whole, name: string) =>
      name.startsWith("#x") || name.startsWith("#X")
        ? String.fromCodePoint(Number.parseInt(name.slice(2), 16))
        : name.startsWith("#")
        ? String.fromCodePoint(Number(name.slice(1)))
        : entities[name] ?? whole)
    .replace(/\s+/g, " ")
    .trim()

/** An excerpt without the section's heading at its start, which the row's label already says. */
export const withoutHeading = (excerpt: string, heading: string): string =>
  excerpt.toLowerCase().startsWith(heading.toLowerCase())
    ? excerpt.slice(heading.length).replace(/^[\s.:]+/, "")
    : excerpt

/**
 * Pagefind's pages as rows. A label that another row already has gets its
 * page's title after it, as the palette tells rows apart by label.
 */
export const toResults = (pages: ReadonlyArray<PagefindData>): ReadonlyArray<SearchResult> => {
  const taken = new Set<string>()
  const unique = (label: string, page: string): string => {
    let candidate = taken.has(label) ? `${label} · ${page}` : label
    for (let n = 2; taken.has(candidate); n++) candidate = `${label} · ${page} ${n}`
    taken.add(candidate)
    return candidate
  }
  return pages.flatMap((page) => {
    const title = page.meta.title ?? page.url
    const sections = page.sub_results === undefined || page.sub_results.length === 0
      ? [{ title, url: page.url, excerpt: page.excerpt }]
      : page.sub_results.slice(0, sectionLimit)
    return sections.map((section) => ({
      value: section.url.replace(/^\//, ""),
      label: unique(section.title, title),
      group: title,
      description: withoutHeading(excerptText(section.excerpt), section.title)
    }))
  })
}

/** The docs' sections that match `query`, best first. `root` is the way back to the site's top folder. */
export const searchDocs = async (options: { readonly root: string; readonly query: string }): Promise<ReadonlyArray<SearchResult>> => {
  const pagefind = await load(options.root)
  const found = await pagefind.search(options.query)
  if (found === null) return []
  return toResults(await Promise.all(found.results.slice(0, pageLimit).map((result) => result.data())))
}
