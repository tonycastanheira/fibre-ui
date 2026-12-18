// The groups the site files components under, and the components the home
// page names for each: every one must be a real component with a page.
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { componentCount, componentTitle } from "../site/count.ts"
import { groups, helpers, highlights } from "../site/groups.ts"
import { pageNames } from "../site/pages.ts"

const site = join(import.meta.dirname, "../site")
const pages = new Set(pageNames(site).map((page) => page.name))
const registry = JSON.parse(readFileSync(join(import.meta.dirname, "../public/r/registry.json"), "utf8")) as {
  readonly items: ReadonlyArray<{ readonly name: string }>
}

describe("the home page's catalogue", () => {
  it("names six components for every group", () => {
    expect(Object.keys(highlights).sort()).toEqual(groups.map((group) => group.id).sort())
    for (const group of groups) expect(highlights[group.id], group.id).toHaveLength(6)
  })

  it("names only components that have a page, each once", () => {
    const named = Object.values(highlights).flat()
    expect(named.filter((name) => !pages.has(name))).toEqual([])
    expect(new Set(named).size).toBe(named.length)
  })
})

describe("the component count", () => {
  it("is the number of component pages, leaving out the helpers", () => {
    expect(componentCount).toBe(pages.size)
    expect(componentCount).toBe(registry.items.filter((item) => !helpers.has(item.name)).length)
  })

  it("titles a component from the registry, in sentence case", () => {
    expect(componentTitle("stat-card")).toBe("Stat card")
    expect(componentTitle("json-viewer")).toBe("JSON viewer")
    expect(componentTitle("no-such-thing")).toBe("no-such-thing")
  })
})
