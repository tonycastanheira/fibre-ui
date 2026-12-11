// Every component page has its documentation, and the doc only points at
// pages that exist, as `site/pages.ts` lists them.
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import type { Doc } from "../site/doc.ts"
import { pageNames } from "../site/pages.ts"

const docs = import.meta.glob<{ readonly default: Doc }>("../site/docs/*.ts", { eager: true })
const docOf = (name: string) => docs[`../site/docs/${name}.ts`]?.default
const pages = pageNames(join(import.meta.dirname, "../site")).map((page) => page.name)

describe("component docs", () => {
  it("covers every component page", () => {
    expect(pages.filter((name) => docOf(name) === undefined)).toEqual([])
  })

  it.each(pages.filter((name) => docOf(name) !== undefined))("%s links only to pages that exist", (name) => {
    const doc = docOf(name)!
    const links = [...doc.related, ...doc.whenNotToUse.flatMap((item) => (item.instead === undefined ? [] : [item.instead]))]
    expect(links.filter((link) => !pages.includes(link))).toEqual([])
    expect(doc.related).not.toContain(name)
  })

  it.each(pages.filter((name) => docOf(name) !== undefined))("%s says enough", (name) => {
    const doc = docOf(name)!
    expect(doc.whenToUse.length).toBeGreaterThan(0)
    expect(doc.whenNotToUse.length).toBeGreaterThan(0)
    expect(doc.accessibility.length).toBeGreaterThan(1)
    expect(doc.aiNotes.length).toBeGreaterThan(0)
    expect(doc.related.length).toBeGreaterThan(0)
    expect(doc.usage).toContain(`#ui/${name}`)
  })
})
