import { readFile } from "node:fs/promises"
import { createRequire } from "node:module"
import { dirname } from "node:path"
import { Theme } from "fibre-ui"
import { compile } from "tailwindcss"
import { describe, expect, it } from "vitest"

const require = createRequire(import.meta.url)
const ours = new URL("../styles/tailwind.css", import.meta.url).pathname
const kebab = (name: string) =>
  name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`).replace(/(?<=[a-z])(\d)/g, "-$1")

// Runs Tailwind's own compiler over a stylesheet, as a project's build would,
// and returns the CSS it writes for the given classes.
const build = async ({ css, classes }: { css: string; classes: Array<string> }) => {
  const compiler = await compile(css, {
    base: dirname(ours),
    loadStylesheet: async (id) => {
      const path =
        id === "tailwindcss" ? require.resolve("tailwindcss/index.css") : id === "fibre-ui/tailwind.css" ? ours : id
      return { path, base: dirname(path), content: await readFile(path, "utf8") }
    }
  })
  return compiler.build(classes)
}

const stylesheet = `@import "tailwindcss";\n@import "fibre-ui/tailwind.css";\n`

describe("fibre-ui/tailwind.css", () => {
  it("names every colour role the Theme Schema has", async () => {
    const file = await readFile(ours, "utf8")
    const missing = Object.keys(Theme.Roles.fields)
      .filter((role) => role !== "shadowColor")
      .filter((role) => !file.includes(`--color-${kebab(role)}: var(--${kebab(role)});`))
    expect(missing).toEqual([])
  })

  it("gives classes that read the theme's variables", async () => {
    const css = await build({
      css: stylesheet,
      classes: ["bg-brand", "text-muted-foreground", "text-popover-foreground", "text-card-foreground", "border-border", "rounded-md", "shadow-float"]
    })
    expect(css).toMatch(/\.bg-brand \{\s*background-color: var\(--brand\)/)
    expect(css).toMatch(/\.text-muted-foreground \{\s*color: var\(--muted-foreground\)/)
    expect(css).toMatch(/\.text-popover-foreground \{\s*color: var\(--popover-foreground\)/)
    expect(css).toMatch(/\.text-card-foreground \{\s*color: var\(--card-foreground\)/)
    expect(css).toMatch(/\.rounded-md \{\s*border-radius: var\(--radius\)/)
    expect(css).toContain("var(--shadow-float)")
  })

  it("works every size out from the theme's spacing", async () => {
    const css = await build({ css: stylesheet, classes: ["h-8", "px-3", "gap-2"] })
    expect(css).toMatch(/\.h-8 \{\s*height: calc\(var\(--spacing\) \* 8\)/)
    expect(css).toMatch(/\.px-3 \{\s*padding-inline: calc\(var\(--spacing\) \* 3\)/)
  })

  it("gives a transition with no duration the theme's speed and curve", async () => {
    const css = await build({ css: stylesheet, classes: ["transition-colors", "ease-standard"] })
    expect(css).toContain("transition-duration: var(--tw-duration, var(--duration-fast))")
    expect(css).toContain("transition-timing-function: var(--tw-ease, var(--easing))")
    expect(css).toMatch(/\.ease-standard \{\s*--tw-ease: var\(--easing\)/)
  })

  it("turns on dark: with the dark class", async () => {
    const css = await build({ css: stylesheet, classes: ["dark:bg-card"] })
    expect(css).toContain(":is(.dark *)")
  })

  it("names custom tokens as colours with toTailwindCss", async () => {
    const acme = Theme.make({ name: "acme", from: Theme.fibre, custom: { "chart-6": { light: "#111", dark: "#eee" } } })
    const other = Theme.make({ name: "other", from: Theme.fibre, custom: { "chart-7": { light: "#222", dark: "#ddd" } } })
    const css = await build({
      css: stylesheet + Theme.toTailwindCss({ themes: [acme, other] }),
      classes: ["bg-chart-6", "text-chart-7"]
    })
    expect(css).toMatch(/\.bg-chart-6 \{\s*background-color: var\(--chart-6\)/)
    expect(css).toMatch(/\.text-chart-7 \{\s*color: var\(--chart-7\)/)
  })

  it("writes nothing for themes with no custom tokens", () => {
    expect(Theme.toTailwindCss({ themes: [Theme.fibre, Theme.effect] })).toBe("")
  })

  it("keeps a calendar's outside days at full strength, unless they are disabled", async () => {
    const css = await readFile(ours, "utf8")
    expect(css).toContain(":where([data-outside-month]:not([data-selected], :disabled, [data-disabled]))")
  })
})
