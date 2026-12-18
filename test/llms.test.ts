// What the site gives readers that don't run its scripts: llms.txt, each page
// as Markdown, the sitemap, and each page's words in its HTML.
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { order } from "../site/guides-nav.ts"
import {
  componentMarkdown,
  components,
  demote,
  guideMarkdown,
  llmsFiles,
  llmsFullTxt,
  llmsTxt,
  pageText,
  readSite,
  sitemap,
  siteUrl,
  structuredData
} from "../site/llms.ts"

const site = join(import.meta.dirname, "../site")
const base = siteUrl(site)
const items = components(site)

describe("llms.txt", () => {
  const text = llmsTxt(site, base)

  it("opens as llmstxt.org lays it out: a title, then a summary as a quote", () => {
    const [title, blank, summary] = text.split("\n")
    expect(title).toBe("# Fibre UI")
    expect(blank).toBe("")
    expect(summary).toMatch(/^> Fibre UI is the design system for Effect UI/)
  })

  it("says when to use Fibre UI, and how to install it", () => {
    expect(text).toContain("Use Fibre UI when:")
    expect(text).toContain("bunx shadcn@latest add @fibre/button")
    expect(text).toContain(`"@fibre": "${base}r/{name}.json"`)
  })

  it("links every docs page's Markdown, in the sidebar's order", () => {
    const links = [...text.matchAll(/\]\((\S+?\/guides\/([a-z-]+)\.md)\):/g)].map((match) => match[2])
    expect(links).toEqual(order)
  })

  it("links every component's Markdown, with its description", () => {
    for (const item of items) expect(text).toContain(`- [${item.title}](${base}components/${item.name}.md): ${item.description}`)
  })

  it("has a file for every link it makes into the site", () => {
    const files = llmsFiles(site, ["index.html"])
    const links = [...text.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map((match) => match[1]!)
      .filter((link) => link.startsWith(base) && /\.(md|txt)$/.test(link))
    expect(links.length).toBeGreaterThan(order.length + 100)
    for (const link of links) expect(files.has(link.slice(base.length)), link).toBe(true)
  })
})

describe("a docs page as Markdown", () => {
  it("has its title, its description as a quote, and no frontmatter", () => {
    const markdown = guideMarkdown(site, "themes", base)
    expect(markdown.startsWith("# Themes\n\n> ")).toBe(true)
    expect(markdown).not.toMatch(/^---$/m)
    expect(markdown).not.toContain("description:")
  })

  it("leaves out the drawn islands", () => {
    expect(guideMarkdown(site, "index", base)).not.toMatch(/^::[A-Z]/m)
    expect(guideMarkdown(site, "themes", base)).not.toMatch(/^::Swatches/m)
  })

  it("makes every relative link whole, to Markdown for docs pages and components", () => {
    const markdown = guideMarkdown(site, "accessibility", base)
    expect(markdown).toContain(`](${base}guides/themes.md)`)
    expect(markdown).toContain(`](${base}components/button.md)`)
    expect(markdown).toContain(`](${base}design.html)`)
    expect(markdown).not.toMatch(/\]\((?!https?:|#|mailto:)/)
  })
})

describe("llms-full.txt", () => {
  const text = llmsFullTxt(site, base)

  it("has one first-level heading, every docs page under it and every component", () => {
    expect(text.match(/^# /gm)).toHaveLength(1)
    expect(text).toContain("\n## Themes\n")
    expect(text).toContain("\n## Installation\n")
    for (const item of items) expect(text).toContain(`bunx shadcn@latest add @fibre/${item.name}`)
  })

  it("lowers headings but leaves a comment in code alone", () => {
    expect(demote("# Title\n\n## Part\n\n```bash\n# a comment\n```\n")).toBe("## Title\n\n### Part\n\n```bash\n# a comment\n```\n")
  })
})

describe("a component as Markdown", () => {
  it("has its title, description, install command and links", () => {
    const codeBlock = items.find((item) => item.name === "code-block")!
    const markdown = componentMarkdown(codeBlock, base)
    expect(markdown.startsWith(`# ${codeBlock.title}\n\n> ${codeBlock.description}\n`)).toBe(true)
    expect(markdown).toContain("bunx shadcn@latest add @fibre/code-block")
    expect(markdown).toContain("`copy-button`")
    expect(markdown).toContain(`${base}components/code-block.html`)
    expect(markdown).toContain(`${base}r/code-block.json`)
  })
})

describe("the sitemap", () => {
  it("gives each page's whole address, and the home page as the site's", () => {
    const xml = sitemap(base, ["index.html", "guides/themes.html", "components/button.html"])
    expect(xml).toContain(`<loc>${base}</loc>`)
    expect(xml).toContain(`<loc>${base}guides/themes.html</loc>`)
    expect(xml).toContain(`<loc>${base}components/button.html</loc>`)
  })
})

describe("a page's words for readers without scripts", () => {
  const current = readSite(site)

  it("are a component's title, description and install command", () => {
    const text = pageText(current, '<body data-component="dialog" data-root="../">')
    expect(text?.body).toContain("<h1>Dialog</h1>")
    expect(text?.body).toContain("bunx shadcn@latest add @fibre/dialog")
    expect(text?.markdown).toBe(`${base}components/dialog.md`)
  })

  it("are a docs page's whole text", () => {
    const text = pageText(current, '<body data-page="themes" data-root="../">')
    expect(text?.body.startsWith("<h1>Themes</h1>")).toBe(true)
    expect(text?.body).not.toContain("<body>")
    expect(text?.markdown).toBe(`${base}guides/themes.md`)
  })

  it("are what Fibre UI is on the home page, with its docs", () => {
    const text = pageText(current, '<script type="module" src="./home.ts"></script>')
    expect(text?.body).toContain("design system for Effect UI")
    expect(text?.body).toContain(`${base}guides/installation.html`)
  })

  it("are nothing for a page with no words of its own", () => {
    expect(pageText(current, '<script type="module" src="./design.ts"></script>')).toBeUndefined()
  })
})

describe("the home page's schema.org data", () => {
  it("is JSON with no way to close its script", () => {
    const json = structuredData(base)
    expect(json).not.toContain("<")
    expect(JSON.parse(json)).toMatchObject({ "@type": "SoftwareSourceCode", name: "Fibre UI", url: base })
  })
})
