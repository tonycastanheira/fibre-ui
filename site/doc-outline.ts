// A docs page's text and its outline, from its Markdown document. The docs
// layout (`guide.ts`) gives each heading its id from here, and the search
// index (`search-index.ts`) links to the same ids, so the two can't drift.
import type { Markdown } from "effect/ui/html"

/** The words of some inline Markdown, without its marks. */
export const plain = (content: ReadonlyArray<Markdown.Inline>): string =>
  content.map((inline) =>
    inline._tag === "Text" || inline._tag === "InlineCode" ? inline.value : "content" in inline ? plain(inline.content) : ""
  ).join("")

/** A heading's id: its words, lower case, joined by dashes. */
export const idOf = (text: string): string => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

export interface OutlineEntry {
  readonly id: string
  readonly label: string
  readonly level: 2 | 3
}

/**
 * The second and third level headings, in order, each with its id. A heading
 * that repeats another's text gets a number after its id.
 */
export const outlineOf = (blocks: ReadonlyArray<Markdown.Block>): ReadonlyArray<OutlineEntry> =>
  blocks.reduce<ReadonlyArray<OutlineEntry>>((found, block) => {
    if (block._tag !== "Heading" || (block.level !== 2 && block.level !== 3)) return found
    const label = plain(block.content)
    const base = idOf(label)
    const taken = found.filter((heading) => heading.id === base || heading.id.startsWith(base + "-")).length
    return [...found, { id: taken === 0 ? base : `${base}-${taken + 1}`, label, level: block.level }]
  }, [])
