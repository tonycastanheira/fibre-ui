import tailwindcss from "@tailwindcss/vite"
import { defineConfig, type Plugin } from "vite"
import { alias } from "../vitest.config.ts"
import { readApi } from "./api-docs.ts"
import { writePages } from "./pages.ts"

// A page per component, written before Vite reads the inputs.
const pages = writePages(import.meta.dirname)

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

// The showcase site: `bun run dev` serves it on port 5200, and
// `bun run site:build` writes it to `dist-site/` for GitHub Pages.
export default defineConfig({
  // Relative, so the built site works from a project page's folder.
  base: "./",
  resolve: { alias },
  plugins: [tailwindcss(), api()],
  // The registry's JSON, served at `r/<name>.json` beside the pages.
  publicDir: "../public",
  build: {
    // The component pages load their doc with a top-level `await`.
    target: "es2022",
    outDir: "../dist-site",
    emptyOutDir: true,
    rollupOptions: { input: ["site/index.html", "site/components.html", "site/design.html", "site/icons.html", "site/agent.html", ...pages] }
  }
})
