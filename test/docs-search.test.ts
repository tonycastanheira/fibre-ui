// The docs' search: the pages the index reads, with the heading ids the docs
// layout gives, and the rows the command palette draws from Pagefind's results.
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { Schema } from "effect"
import { MarkdownParser } from "effect/ui/html"
import { afterAll, describe, expect, it } from "vitest"
import { outlineOf } from "../site/doc-outline.ts"
import { excerptText, toResults, withoutHeading } from "../site/docs-search.ts"
import { order } from "../site/guides-nav.ts"
import { islandDefinitions } from "../site/islands.ts"
import { buildSearchIndex, closeSearchIndex, searchPages } from "../site/search-index.ts"

const site = join(import.meta.dirname, "../site")
const pages = searchPages(site)

afterAll(() => closeSearchIndex())

describe("the search index's pages", () => {
  it("are every docs page, in the sidebar's order, each at its own address", () => {
    expect(pages.map((page) => page.slug)).toEqual(order)
    expect(pages.find((page) => page.slug === "themes")?.url).toBe("guides/themes.html")
  })

  it("give each second and third level heading the id the docs layout gives it", () => {
    const source = readFileSync(join(site, "content", "themes.md"), "utf8")
    const { document } = MarkdownParser.parseMarkdownWithFrontmatter(source, {
      islands: islandDefinitions,
      frontmatter: Schema.Struct({ description: Schema.String })
    })
    const ids = outlineOf(document.blocks).map((heading) => heading.id)
    const html = pages.find((page) => page.slug === "themes")!.html
    expect(ids.length).toBeGreaterThan(2)
    expect([...html.matchAll(/<h[23] id="([^"]+)"/g)].map((match) => match[1])).toEqual(ids)
  })

  it("start with the page's title and description, and leave out the drawn islands", () => {
    const index = pages.find((page) => page.slug === "index")!
    expect(index.title).toBe("Introduction")
    expect(index.html).toContain("<h1>Introduction</h1>")
    expect(index.html).not.toContain("::")
  })

  it("escape the page's text, so it can't become markup", () => {
    expect(pages.every((page) => !/<script/i.test(page.html))).toBe(true)
  })

  it("build into Pagefind's client and index, without Pagefind's own search UIs", async () => {
    const files = (await buildSearchIndex(site)).map((file) => file.path)
    expect(files).toContain("pagefind.js")
    expect(files).toContain("pagefind-entry.json")
    expect(files.some((path) => path.startsWith("fragment/"))).toBe(true)
    expect(files.filter((path) => /^pagefind-(ui|modular-ui|component-ui|highlight)\./.test(path))).toEqual([])
  }, 30_000)
})

describe("the search's rows", () => {
  it("drop Pagefind's marks and read its escapes back as text", () => {
    expect(excerptText("Use <mark>Theme</mark>.make &amp; check &lt;b&gt; &quot;it&quot; &#39;now&#39;")).toBe(
      "Use Theme.make & check <b> \"it\" 'now'"
    )
  })

  it("leave out the heading an excerpt starts with, which the label already says", () => {
    expect(withoutHeading("Limits. audit measures hex colours only", "Limits")).toBe("audit measures hex colours only")
    expect(withoutHeading("The dark: variant applies", "Dark mode")).toBe("The dark: variant applies")
  })

  it("are a page's sections, grouped by page, each opening at its section", () => {
    const rows = toResults([{
      url: "/guides/themes.html",
      meta: { title: "Themes" },
      excerpt: "",
      sub_results: [
        { title: "Make a theme", url: "/guides/themes.html#make-a-theme", excerpt: "Start from the <mark>theme</mark>" },
        { title: "Limits", url: "/guides/themes.html#limits", excerpt: "Limits. hex only" }
      ]
    }])
    expect(rows).toEqual([
      { value: "guides/themes.html#make-a-theme", label: "Make a theme", group: "Themes", description: "Start from the theme" },
      { value: "guides/themes.html#limits", label: "Limits", group: "Themes", description: "hex only" }
    ])
  })

  it("keep every label unique, as the palette tells rows apart by label", () => {
    const page = (title: string) => ({
      url: `/guides/${title}.html`,
      meta: { title },
      excerpt: "",
      sub_results: [{ title: "Install", url: `/guides/${title}.html#install`, excerpt: "" }]
    })
    expect(toResults([page("Chat"), page("Forms")]).map((row) => row.label)).toEqual(["Install", "Install · Forms"])
  })

  it("show a page with no sections as one row", () => {
    expect(toResults([{ url: "/guides/roadmap.html", meta: { title: "Roadmap" }, excerpt: "What is <mark>done</mark>" }])).toEqual([
      { value: "guides/roadmap.html", label: "Roadmap", group: "Roadmap", description: "What is done" }
    ])
  })
})
