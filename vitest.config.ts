import { defineConfig } from "vitest/config"

const at = (path: string) => new URL(path, import.meta.url).pathname

// The package's own name points at the source, so the tests never need a build.
export const alias = [{ find: /^fibre-ui$/, replacement: at("./src/index.ts") }]

export default defineConfig({
  resolve: { alias },
  test: {
    coverage: { provider: "v8", include: ["src/**"], reporter: ["text-summary", "lcov"] }
  }
})
