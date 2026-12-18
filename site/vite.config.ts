import tailwindcss from "@tailwindcss/vite"
import { Schema } from "effect"
import { markdown } from "effect/ui/html/MarkdownVite"
import { join } from "node:path"
import { defineConfig, type Plugin } from "vite"
import { alias } from "../vitest.config.ts"
import { readApi } from "./api-docs.ts"
import { writeGuidePages } from "./guide-pages.ts"
import { islandDefinitions } from "./islands.ts"
import { llms } from "./llms.ts"
import { buildSearchIndex, closeSearchIndex, type SearchFile } from "./search-index.ts"
import { writePages } from "./pages.ts"

// A page per component, written before Vite reads the inputs.
const pages = writePages(import.meta.dirname)
// And a page per docs page.
const guides = writeGuidePages(import.meta.dirname)

// Each component's API, read from its source, as `api/<name>.json`: served on
// request while developing, so it follows edits, and written out by the build.
const api = (): Plugin => ({
  name: "fibre-api",
  configureServer: (server) => {
    server.middlewares.use((request, response, next) => {
      const name = request.url?.match(/\/api\/([a-z0-9-]+)\.json(\?|$)/)?.[1]
      if (name === undefined) return next()
      const exports = readApi(import.meta.dirname)[name]
      response.statusCode = exports === undefined ? 404 : 200
      response.setHeader("content-type", "application/json")
      response.end(JSON.stringify(exports ?? []))
    })
  },
  generateBundle() {
    Object.entries(readApi(import.meta.dirname)).forEach(([name, exports]) =>
      this.emitFile({ type: "asset", fileName: `api/${name}.json`, source: JSON.stringify(exports) })
    )
  }
})

// The docs' search index, `pagefind/`: made on the first request while
// developing, and again after a docs page changes, and written out by the build.
const search = (): Plugin => {
  let files: Promise<ReadonlyArray<SearchFile>> | undefined
  // A failed build isn't kept, so the next request tries again.
  const index = () =>
    (files ??= buildSearchIndex(import.meta.dirname).catch((error: unknown) => {
      files = undefined
      throw error
    }))
  const types: Record<string, string> = { js: "text/javascript", json: "application/json", css: "text/css" }
  return {
    name: "fibre-search",
    configureServer: (server) => {
      server.watcher.on("change", (file) => {
        if (/[/\\](content[/\\][^/\\]+\.md|ROADMAP\.md)$/.test(file)) files = undefined
      })
      server.httpServer?.on("close", () => void closeSearchIndex())
      server.middlewares.use((request, response, next) => {
        const path = request.url?.match(/^\/pagefind\/([^?#]+)/)?.[1]
        if (path === undefined) return next()
        index().then((all) => {
          const file = all.find((candidate) => candidate.path === path)
          response.statusCode = file === undefined ? 404 : 200
          response.setHeader("content-type", types[path.slice(path.lastIndexOf(".") + 1)] ?? "application/octet-stream")
          response.end(file?.content ?? "")
        }, next)
      })
    },
    async generateBundle() {
      for (const file of await index()) this.emitFile({ type: "asset", fileName: `pagefind/${file.path}`, source: file.content })
    },
    closeBundle: () => closeSearchIndex().then(() => undefined)
  }
}

// Every page the build writes.
const input = ["site/index.html", "site/components.html", "site/design.html", "site/icons.html", "site/agent.html", ...pages, ...guides]

// Fibre's own source: the components, `cn`, and the package's modules.
const fibreSource = new RegExp(`^${join(import.meta.dirname, "..").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[\\\\/](ui|lib|src)[\\\\/]`)

// The showcase site: `bun run dev` serves it on port 5200, and
// `bun run site:build` writes it to `dist-site/` for GitHub Pages.
export default defineConfig({
  // Relative, so the built site works from a project page's folder.
  base: "./",
  resolve: { alias },
  plugins: [
    tailwindcss(),
    api(),
    search(),
    // llms.txt, each page as Markdown, the sitemap, and each page's words for readers without scripts.
    llms(import.meta.dirname, input),
    // Each docs page is a Markdown file, compiled to a document when the site
    // is built. A page outside what Effect UI's Markdown reads fails the build.
    markdown({
      islands: islandDefinitions,
      frontmatter: [{ files: "content/**", schema: Schema.Struct({ description: Schema.String }) }]
    })
  ],
  // The registry's JSON, served at `r/<name>.json` beside the pages.
  publicDir: "../public",
  build: {
    // The component pages load their doc with a top-level `await`.
    target: "es2022",
    outDir: "../dist-site",
    emptyOutDir: true,
    rollupOptions: {
      input,
      // Left to itself, the bundler gives each component its own file, as the
      // examples share them, so a page asked for 250 files: a second or more
      // on a real connection even when they were cached. Effect, and Fibre's
      // own source, each go in one file instead. The PDF, editor and video
      // libraries keep their own files, loaded when a page uses them.
      // `e2e/page-weight.e2e.ts` keeps the count down.
      output: {
        codeSplitting: {
          groups: [
            { name: "effect", test: /[\\/]node_modules[\\/]effect[\\/]/, priority: 2 },
            { name: "fibre", test: fibreSource, priority: 1 }
          ]
        }
      }
    }
  }
})
