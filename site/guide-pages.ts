// Writes one HTML file per docs page, `site/guides/<slug>.html`, when Vite
// starts, from `components.html`'s head: the page's title and description,
// and `data-root="../"` so its links reach the site's top folder. The folder
// is generated, so it isn't committed.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { order } from "./guides-nav.ts"

const escape = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;")

/** A page's title, its first line, and its description, from its frontmatter. */
const readPage = (folder: string, slug: string): { readonly title: string; readonly description: string } => {
  if (slug === "roadmap") return { title: "Roadmap", description: "What is done and what is planned." }
  const source = readFileSync(join(folder, "content", `${slug}.md`), "utf8")
  return {
    title: source.match(/^# (.+)$/m)?.[1] ?? slug,
    description: source.match(/^description: (.+)$/m)?.[1] ?? ""
  }
}

/** Writes the pages, and returns their paths for Vite's build. */
export const writeGuidePages = (folder: string): ReadonlyArray<string> => {
  const template = readFileSync(join(folder, "components.html"), "utf8")
  const out = join(folder, "guides")
  rmSync(out, { recursive: true, force: true })
  mkdirSync(out)
  return order.map((slug) => {
    const { description, title } = readPage(folder, slug)
    const html = template
      .replace(/<title>[^<]*<\/title>/, `<title>${escape(title)}: Fibre UI docs</title>`)
      .replace(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${escape(description)}"`)
      .replace("<body>", `<body data-page="${escape(slug)}" data-root="../">`)
      .replace('src="./gallery.ts"', 'src="../guide.ts"')
    const path = join(out, `${slug}.html`)
    writeFileSync(path, html)
    return path
  })
}
