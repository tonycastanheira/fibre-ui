import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"
import { alias } from "../vitest.config.ts"
import { writePages } from "./pages.ts"

// A page per component, written before Vite reads the inputs.
const pages = writePages(import.meta.dirname)

// The showcase site: `bun run dev` serves it on port 5200, and
// `bun run site:build` writes it to `dist-site/` for GitHub Pages.
export default defineConfig({
  // Relative, so the built site works from a project page's folder.
  base: "./",
  resolve: { alias },
  plugins: [tailwindcss()],
  // The registry's JSON, served at `r/<name>.json` beside the pages.
  publicDir: "../public",
  build: {
    outDir: "../dist-site",
    emptyOutDir: true,
    rollupOptions: { input: ["site/index.html", "site/components.html", ...pages] }
  }
})
