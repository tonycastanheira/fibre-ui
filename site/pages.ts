// Writes one HTML file per component, `site/components/<name>.html`, when Vite
// starts: each is the overview page's HTML with the component's name and
// title, and `data-root="../"` so its links reach the site's top folder. The
// folder is generated, so it isn't committed.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"

/** Registry items that are helpers for other components, not components to show. */
const helpers = new Set(["utils", "positioning", "direction-provider"])

/** Every component with a page, from the registry. */
export const pageNames = (folder: string): ReadonlyArray<{ readonly name: string; readonly title: string }> => {
  const registry = JSON.parse(readFileSync(join(folder, "../public/r/registry.json"), "utf8")) as {
    readonly items: ReadonlyArray<{ readonly name: string; readonly title: string }>
  }
  return registry.items.filter((item) => !helpers.has(item.name)).map((item) => ({ name: item.name, title: item.title }))
}

const escape = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;")

/** Writes the pages, and returns their paths for Vite's build. */
export const writePages = (folder: string): ReadonlyArray<string> => {
  const template = readFileSync(join(folder, "components.html"), "utf8")
  const out = join(folder, "components")
  rmSync(out, { recursive: true, force: true })
  mkdirSync(out)
  return pageNames(folder).map(({ name, title }) => {
    const html = template
      .replace(/<title>[^<]*<\/title>/, `<title>${escape(title)}: Fibre UI components</title>`)
      .replace(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${escape(title)}, live, with the command that adds it."`)
      .replace("<body>", `<body data-component="${escape(name)}" data-root="../">`)
      .replace('src="./gallery.ts"', 'src="../gallery.ts"')
    const path = join(out, `${name}.html`)
    writeFileSync(path, html)
    return path
  })
}
