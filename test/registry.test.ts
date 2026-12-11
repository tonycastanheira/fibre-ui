import { readdirSync, readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"

const ours = readdirSync("ui").filter((file) => file.endsWith(".ts")).map((file) => file.slice(0, -3))

type Item = {
  readonly name: string
  readonly registryDependencies: ReadonlyArray<string>
  readonly files: ReadonlyArray<{ readonly path: string; readonly content: string }>
}

describe("the registry", () => {
  test("has an item for every Fibre UI component: run `bun run registry:build` after adding one", () => {
    const index: { readonly items: ReadonlyArray<{ readonly name: string }> } = JSON.parse(
      readFileSync("public/r/registry.json", "utf8")
    )
    expect(index.items.map((item) => item.name).sort()).toEqual(["utils", ...ours].sort())
  })

  test.each(ours)("%s is up to date with its source: run `bun run registry:build` after changing it", (name) => {
    const item: Item = JSON.parse(readFileSync(`public/r/${name}.json`, "utf8"))
    expect(item.files[0]?.content).toBe(readFileSync(`ui/${name}.ts`, "utf8"))
  })

  test.each(ours)("%s names the components it imports", (name) => {
    const item: Item = JSON.parse(readFileSync(`public/r/${name}.json`, "utf8"))
    const source = readFileSync(`ui/${name}.ts`, "utf8")
    for (const [, file] of source.matchAll(/from "#ui\/([a-z-]+)"/g)) {
      expect(item.registryDependencies).toContain(`@fibre/${file}`)
    }
    if (source.includes('from "#lib/cn"')) expect(item.registryDependencies).toContain("@fibre/utils")
    expect(item.registryDependencies.filter((each) => !each.startsWith("@fibre/"))).toEqual([])
  })

  test("utils is up to date with lib/cn.ts", () => {
    const item: Item = JSON.parse(readFileSync("public/r/utils.json", "utf8"))
    expect(item.files[0]?.content).toBe(readFileSync("lib/cn.ts", "utf8"))
  })
})
