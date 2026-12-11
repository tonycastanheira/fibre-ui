// Every option on a component page's API table is described, by a doc comment
// in Fibre UI's source or by the doc's `options` for effectcn's, and the doc
// describes no option the component doesn't have.
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { readApi } from "../site/api-docs.ts"
import type { Doc } from "../site/doc.ts"

const docs = import.meta.glob<{ readonly default: Doc }>("../site/docs/*.ts", { eager: true })
const api = readApi(join(import.meta.dirname, "../site"))
const named = Object.entries(docs).map(([path, module]) => ({ name: path.slice("../site/docs/".length, -3), doc: module.default }))

describe("component API docs", () => {
  it("describe every option", () => {
    const missing = named.flatMap(({ doc, name }) =>
      (api[name] ?? []).flatMap((item) =>
        item.options
          .filter((option) => option.name !== "class" && option.description === "" && doc.options?.[item.name]?.[option.name] === undefined)
          .map((option) => `${name}: ${item.name}.${option.name}`)
      )
    )
    expect(missing).toEqual([])
  })

  it("describe no option that doesn't exist", () => {
    const stale = named.flatMap(({ doc, name }) =>
      Object.entries(doc.options ?? {}).flatMap(([exported, options]) =>
        Object.keys(options)
          .filter((option) => !(api[name] ?? []).some((item) => item.name === exported && item.options.some((each) => each.name === option)))
          .map((option) => `${name}: ${exported}.${option}`)
      )
    )
    expect(stale).toEqual([])
  })
})
