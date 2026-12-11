// Every example and playground on the site loads, says what it shows, and
// draws something; every playground belongs to a component page.
import { readdirSync } from "node:fs"
import { describe, expect, test } from "vitest"

const pageNames = new Set(readdirSync("ui").map((file) => file.replace(/\.ts$/, "")))
const exampleFiles = readdirSync("site/examples", { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".ts")).sort()
const playgroundFiles = readdirSync("site/playgrounds").filter((file) => file.endsWith(".ts")).sort()

describe("examples", () => {
  test.each(exampleFiles)("%s has a title and a view, and belongs to a component", async (file) => {
    const module = await import(`../site/examples/${file}`)
    expect(module.meta.title.length).toBeGreaterThan(0)
    expect(typeof module.default).toBe("function")
    expect(pageNames.has(file.split("/")[0]!)).toBe(true)
    expect(file.split("/")[1]).toMatch(/^\d{2}-[a-z0-9-]+\.ts$/)
  })
})

describe("playgrounds", () => {
  test.each(playgroundFiles)("%s belongs to a component", async (file) => {
    const module = await import(`../site/playgrounds/${file}`)
    expect(typeof module.default).toBe("function")
    expect(pageNames.has(file.replace(/\.ts$/, ""))).toBe(true)
  })
})
