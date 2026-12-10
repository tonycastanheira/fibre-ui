import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"
import { alias } from "../vitest.config.ts"

// The dev page: `bun run dev`, on port 5200. Not published.
export default defineConfig({
  resolve: { alias },
  plugins: [tailwindcss()]
})
